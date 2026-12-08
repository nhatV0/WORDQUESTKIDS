import { ELEMENTARY_DICTIONARY } from "../data/dictionary";
import { LetterTile, WordEntry, WordLevel } from "../types/game";

const TRAY_SIZE = 9;

const WEIGHTED_LETTERS =
  "EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOOUUUU" +
  "TTTTTTNNNNNNSSSSSSRRRRRRLLLLLLDDDDCCCMMMPPPGGBBHHWFYK";

const DICTIONARY_MAP = new Map<string, WordEntry>(
  ELEMENTARY_DICTIONARY.map((entry) => [entry.word, entry])
);

function getCharCounts(chars: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ch of chars) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  return counts;
}

export function canFormWord(word: string, trayCounts: Record<string, number>): boolean {
  const needed: Record<string, number> = {};
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    needed[ch] = (needed[ch] || 0) + 1;
    if (needed[ch] > (trayCounts[ch] || 0)) {
      return false;
    }
  }
  return true;
}

export function findValidWordsInTray(
  tray: LetterTile[],
  lastSubmittedWord: string | null
): WordEntry[] {
  const trayCounts = getCharCounts(tray.map((t) => t.char));
  return ELEMENTARY_DICTIONARY.filter(
    (entry) =>
      entry.word !== lastSubmittedWord && canFormWord(entry.word, trayCounts)
  );
}

export function calculateWordDamage(word: string): { damage: number; isCritical: boolean } {
  const len = word.length;
  if (len <= 3) return { damage: 10, isCritical: false };
  if (len === 4) return { damage: 16, isCritical: false };
  if (len === 5) return { damage: 25, isCritical: true };
  return { damage: 36, isCritical: true };
}

export function generateSafeTray(
  maxLevel: WordLevel,
  lastSubmittedWord: string | null
): { tray: LetterTile[]; validWords: WordEntry[] } {
  const pool = ELEMENTARY_DICTIONARY.filter(
    (item) => item.level <= maxLevel && item.word !== lastSubmittedWord
  );

  const levelExactPool = pool.filter((item) => item.level === maxLevel);
  const candidatePool =
    levelExactPool.length > 0 && Math.random() < 0.7 ? levelExactPool : pool;

  const seedEntry =
    candidatePool[Math.floor(Math.random() * candidatePool.length)] ||
    ELEMENTARY_DICTIONARY[0];

  const chars: string[] = seedEntry.word.split("");

  while (chars.length < TRAY_SIZE) {
    const randChar =
      WEIGHTED_LETTERS[Math.floor(Math.random() * WEIGHTED_LETTERS.length)];
    chars.push(randChar);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const tray: LetterTile[] = chars.map((char, index) => ({
    id: `tile-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    char,
    isHinted: false,
  }));

  const validWords = findValidWordsInTray(tray, lastSubmittedWord);

  if (validWords.length === 0) {
    return generateSafeTray(1, null);
  }

  return { tray, validWords };
}

export function lookupWord(
  rawWord: string,
  tray: LetterTile[],
  lastSubmittedWord: string | null
): { ok: true; entry: WordEntry } | { ok: false; reason: string } {
  const word = rawWord.trim().toUpperCase();
  if (word.length < 3) {
    return { ok: false, reason: "Từ cần có ít nhất 3 chữ cái nhé!" };
  }
  if (word === lastSubmittedWord) {
    return { ok: false, reason: "Không dùng lại từ vừa đánh ở lượt trước!" };
  }
  const trayCounts = getCharCounts(tray.map((t) => t.char));
  if (!canFormWord(word, trayCounts)) {
    return { ok: false, reason: "Chữ cái không có đủ trong khay!" };
  }
  const found = DICTIONARY_MAP.get(word);
  if (!found) {
    return { ok: false, reason: `"${word}" chưa có trong từ điển tiểu học!` };
  }
  return { ok: true, entry: found };
}
