export type WordLevel = 1 | 2 | 3;

export interface WordEntry {
  word: string;
  meaning: string;
  level: WordLevel;
  topic: string;
}

export type MonsterType = "slime" | "mushroom" | "bat" | "dragon";

export interface StageConfig {
  id: number;
  name: string;
  monsterName: string;
  monsterType: MonsterType;
  maxHp: number;
  enemyAttack: number;
  wordLevel: WordLevel;
  isBoss?: boolean;
}

export interface LetterTile {
  id: string;
  char: string;
}

export type BattlePhase =
  | "PLAYER_INPUT"
  | "HERO_ATTACK"
  | "ENEMY_ATTACK"
  | "VICTORY"
  | "DEFEAT";

export interface UsedWordRecord {
  word: string;
  meaning: string;
  damage: number;
  isTargetBonus?: boolean;
}

export interface SaveData {
  unlockedStage: number;
  completedStages: Record<
    number,
    {
      stars: number;
      bestWords: string[];
    }
  >;
  learnedWords: string[];
  soundEnabled: boolean;
}

export type ValidationTier =
  | "TARGET"
  | "VALID_DICT"
  | "NEAR_MISS"
  | "DUPLICATE"
  | "INVALID";

export interface WordValidationResult {
  ok: boolean;
  tier: ValidationTier;
  reason?: string;
  entry?: WordEntry;
  damage?: number;
  isTargetBonus?: boolean;
  ultiGain?: number;
  nearMissTarget?: WordEntry;
}

export type HeroPose = "idle" | "focus" | "attack" | "hurt" | "celebrate";
export type MonsterPose = "idle" | "telegraph" | "hurt" | "low_hp" | "defeat";
