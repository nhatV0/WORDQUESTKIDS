import { SaveData } from "../types/game";

const LEGACY_STORAGE_KEY = "wordquest_kids_save_v1";
const STORAGE_KEY = "wordquest_kids_save_v2";

export const DEFAULT_SAVE_DATA: SaveData = {
  unlockedStage: 1,
  completedStages: {},
  learnedWords: [],
  soundEnabled: true,
};

function sanitizeCompletedStages(
  raw: unknown
): SaveData["completedStages"] {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const clean: SaveData["completedStages"] = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const stageId = Number(key);
    if (!Number.isInteger(stageId) || stageId < 1 || stageId > 12) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;

    const entry = value as { stars?: unknown; bestWords?: unknown };
    const rawStars = Number(entry.stars);
    const stars = Number.isFinite(rawStars)
      ? Math.max(1, Math.min(3, Math.round(rawStars)))
      : 1;
    const bestWords = Array.isArray(entry.bestWords)
      ? entry.bestWords.filter((w): w is string => typeof w === "string")
      : [];

    clean[stageId] = { stars, bestWords };
  }
  return clean;
}

export function loadSaveData(): SaveData {
  if (typeof window === "undefined") return DEFAULT_SAVE_DATA;
  try {
    // Clean legacy v1 save key so fresh v2 deployment doesn't carry stale v1 state
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE_DATA;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedStage:
        typeof parsed.unlockedStage === "number" &&
        Number.isFinite(parsed.unlockedStage) &&
        parsed.unlockedStage >= 1
          ? Math.min(12, Math.floor(parsed.unlockedStage))
          : 1,
      completedStages: sanitizeCompletedStages(parsed.completedStages),
      learnedWords: Array.isArray(parsed.learnedWords)
        ? parsed.learnedWords.filter((w): w is string => typeof w === "string")
        : [],
      soundEnabled:
        typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_SAVE_DATA;
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Bỏ qua an toàn khi trình duyệt chặn localStorage
  }
}

export function resetSaveData(): SaveData {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Bỏ qua an toàn khi trình duyệt chặn localStorage
    }
  }
  return { ...DEFAULT_SAVE_DATA, completedStages: {}, learnedWords: [] };
}
