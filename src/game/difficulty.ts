export type DifficultyKey = 'easy' | 'normal' | 'hard';

export interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  startFuel: number;
  fuelPerSecond: number;
  fuelPerMove: number;
  arrivalRadiusM: number;
  spawnMinDistanceM: number;
  spawnSearchRadiusM: number;
}

const SHARED = {
  startFuel: 100,
  arrivalRadiusM: 50,
  spawnMinDistanceM: 100,
  spawnSearchRadiusM: 500,
};

export const DIFFICULTY_PRESETS: Record<DifficultyKey, DifficultyConfig> = {
  easy: {
    key: 'easy',
    label: '쉬움',
    ...SHARED,
    fuelPerSecond: SHARED.startFuel / 300,
    fuelPerMove: 0.3,
  },
  normal: {
    key: 'normal',
    label: '보통',
    ...SHARED,
    fuelPerSecond: SHARED.startFuel / 180,
    fuelPerMove: 0.5,
  },
  hard: {
    key: 'hard',
    label: '어려움',
    ...SHARED,
    fuelPerSecond: SHARED.startFuel / 60,
    fuelPerMove: 0.7,
  },
};

export function estimateTimeBudgetSec(cfg: DifficultyConfig): number {
  return Math.round(cfg.startFuel / cfg.fuelPerSecond);
}
