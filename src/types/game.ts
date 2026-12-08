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
  isBoss: boolean;
  maxHp: number;
  enemyAttack: number;
  wordLevel: WordLevel;
}

export interface LetterTile {
  id: string;
  char: string;
  isHinted: boolean;
}

export type BattlePhase =
  | "STAGE_INTRO"
  | "PLAYER_INPUT"
  | "PLAYER_ATTACK"
  | "ENEMY_REACT"
  | "STAGE_WIN"
  | "STAGE_LOSE";

export interface UsedWordRecord {
  word: string;
  meaning: string;
  damage: number;
}

export interface SaveData {
  unlockedStage: number;
  completedStages: Record<number, { stars: number; bestWords: string[] }>;
  learnedWords: string[];
  soundEnabled: boolean;
}
