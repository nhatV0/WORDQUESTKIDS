import { ELEMENTARY_DICTIONARY } from "../data/dictionary";
import commonWordsRaw from "../data/commonWords.json";
import { WordEntry, WordLevel, WordValidationResult } from "../types/game";

const TRAY_SIZE = 9;
const VOWELS = ["A", "E", "I", "O", "U"];
const EXTRA_CONSONANTS = "BCDFGHJKLMNPRSTW".split("");

export const DICTIONARY_MAP = new Map<string, WordEntry>(
  ELEMENTARY_DICTIONARY.map((entry) => [entry.word, entry])
);

export const COMMON_DICTIONARY_SET = new Set<string>(
  commonWordsRaw as string[]
);

const WORDS_BY_LENGTH = new Map<number, WordEntry[]>();
for (const entry of ELEMENTARY_DICTIONARY) {
  const bucket = WORDS_BY_LENGTH.get(entry.word.length) ?? [];
  bucket.push(entry);
  WORDS_BY_LENGTH.set(entry.word.length, bucket);
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function canBuildFromTray(word: string, tray: string[]): boolean {
  const counts: Record<string, number> = {};
  for (const ch of tray) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  for (const ch of word) {
    if (!counts[ch]) return false;
    counts[ch] -= 1;
  }
  return true;
}

export function generateSafeTray(level: WordLevel): string[] {
  const minLen = level === 1 ? 3 : level === 2 ? 4 : 5;
  const maxLen = level === 1 ? 4 : level === 2 ? 5 : 6;

  const pool = ELEMENTARY_DICTIONARY.filter(
    (entry) =>
      entry.level === level &&
      entry.word.length >= minLen &&
      entry.word.length <= maxLen
  );

  const seed = pool[Math.floor(Math.random() * pool.length)];
  const letters = seed.word.split("");

  while (letters.length < TRAY_SIZE) {
    const vowelCount = letters.filter((c) => VOWELS.includes(c)).length;
    if (vowelCount < 3) {
      letters.push(VOWELS[Math.floor(Math.random() * VOWELS.length)]);
    } else {
      letters.push(
        EXTRA_CONSONANTS[Math.floor(Math.random() * EXTRA_CONSONANTS.length)]
      );
    }
  }

  return shuffleArray(letters);
}

export function calcWordDamage(word: string): number {
  const len = word.length;
  if (len <= 3) return 12;
  if (len === 4) return 18;
  if (len === 5) return 26;
  return 34 + (len - 6) * 8;
}

function isLevenshteinOne(a: string, b: string): boolean {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;

  if (la === lb) {
    let diff = 0;
    for (let i = 0; i < la; i++) {
      if (a[i] !== b[i]) {
        diff += 1;
        if (diff > 1) return false;
      }
    }
    return diff === 1;
  }

  const shorter = la < lb ? a : b;
  const longer = la < lb ? b : a;
  let i = 0;
  let j = 0;
  let skipped = false;
  while (i < shorter.length && j < longer.length) {
    if (shorter[i] === longer[j]) {
      i += 1;
      j += 1;
    } else {
      if (skipped) return false;
      skipped = true;
      j += 1;
    }
  }
  return true;
}

function findNearMissTarget(word: string): WordEntry | undefined {
  const len = word.length;
  for (const targetLen of [len, len - 1, len + 1]) {
    const bucket = WORDS_BY_LENGTH.get(targetLen);
    if (!bucket) continue;
    for (const candidate of bucket) {
      if (isLevenshteinOne(word, candidate.word)) {
        return candidate;
      }
    }
  }
  return undefined;
}

export function validateWord(
  rawWord: string,
  usedWordsInBattle: Set<string> = new Set()
): WordValidationResult {
  const word = rawWord.trim().toUpperCase();

  if (word.length < 3) {
    return {
      ok: false,
      tier: "INVALID",
      reason: "Từ cần có ít nhất 3 chữ cái nhé!",
    };
  }

  if (usedWordsInBattle.has(word)) {
    return {
      ok: false,
      tier: "DUPLICATE",
      reason: `Từ "${word}" đã dùng trong trận này, bé ghép từ mới nhé!`,
    };
  }

  // Tier 1: Elementary Target Word -> 1.25x damage + combo + 25% Ulti
  const targetEntry = DICTIONARY_MAP.get(word);
  if (targetEntry) {
    const baseDamage = calcWordDamage(word);
    return {
      ok: true,
      tier: "TARGET",
      entry: targetEntry,
      damage: Math.round(baseDamage * 1.25),
      isTargetBonus: true,
      ultiGain: 25,
    };
  }

  // Tier 2: Common Offline English Dictionary -> 100% standard damage + keep combo + 20% Ulti
  if (COMMON_DICTIONARY_SET.has(word)) {
    const baseDamage = calcWordDamage(word);
    return {
      ok: true,
      tier: "VALID_DICT",
      entry: {
        word,
        meaning: "Từ tiếng Anh hợp lệ (Mở rộng)",
        level: 2,
        topic: "Bonus",
      },
      damage: baseDamage,
      isTargetBonus: false,
      ultiGain: 20,
    };
  }

  // Tier 3: Near-miss (Levenshtein = 1 to elementary target word) -> Encouraging hint + Shield
  const nearMiss = findNearMissTarget(word);
  if (nearMiss) {
    return {
      ok: false,
      tier: "NEAR_MISS",
      nearMissTarget: nearMiss,
      reason: `Suýt trúng từ "${nearMiss.word}" (${nearMiss.meaning})! Bé thử chỉnh 1 chữ cái nhé!`,
    };
  }

  return {
    ok: false,
    tier: "INVALID",
    reason: `"${word}" chưa đúng chính tả tiếng Anh, bé thử ghép lại nhé!`,
  };
}

export function pickBestHintWord(
  tray: string[],
  level: WordLevel,
  usedWords: Set<string>,
  reviewQueue: string[] = []
): WordEntry | null {
  // Prioritize spaced repetition review words if constructible
  for (const rw of reviewQueue) {
    if (usedWords.has(rw)) continue;
    const entry = DICTIONARY_MAP.get(rw);
    if (entry && canBuildFromTray(entry.word, tray)) {
      return entry;
    }
  }

  const valid = ELEMENTARY_DICTIONARY.filter(
    (entry) =>
      !usedWords.has(entry.word) && canBuildFromTray(entry.word, tray)
  );
  if (valid.length === 0) {
    const anyValid = ELEMENTARY_DICTIONARY.filter((entry) =>
      canBuildFromTray(entry.word, tray)
    );
    return anyValid[0] ?? null;
  }

  const sameLevel = valid.filter((w) => w.level === level);
  const candidates = sameLevel.length > 0 ? sameLevel : valid;
  candidates.sort((a, b) => b.word.length - a.word.length);
  return candidates[0];
}
