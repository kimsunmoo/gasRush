import { create } from 'zustand';
import type { LatLng } from './geo';
import {
  consumeOnMove as fuelConsumeOnMove,
  isEmpty as fuelIsEmpty,
  tickByTime as fuelTickByTime,
} from './fuel';
import { findArrival } from './arrival';
import {
  DIFFICULTY_PRESETS,
  type DifficultyConfig,
  type DifficultyKey,
} from './difficulty';

export interface GasStation {
  id: string;
  name: string;
  brand: string;
  position: LatLng;
}

export type GameStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'cleared'
  | 'failed';

export interface DeclareResult {
  ok: boolean;
  distanceM: number;
  station: GasStation | null;
}

interface GameState {
  status: GameStatus;
  difficulty: DifficultyConfig;
  fuel: number;
  elapsedMs: number;
  moveCount: number;
  spawn: LatLng | null;
  currentPosition: LatLng | null;
  stations: GasStation[];
  clearedStation: GasStation | null;
  error: string | null;

  setDifficulty: (key: DifficultyKey) => void;
  start: (spawn: LatLng, stations: GasStation[]) => void;
  setLoading: () => void;
  setError: (msg: string) => void;
  tick: (deltaMs: number) => void;
  consumeMove: () => void;
  updatePosition: (pos: LatLng) => void;
  declareArrival: () => DeclareResult;
  reset: () => void;
}

const INITIAL_NON_DIFFICULTY = {
  status: 'idle' as GameStatus,
  fuel: DIFFICULTY_PRESETS.normal.startFuel,
  elapsedMs: 0,
  moveCount: 0,
  spawn: null,
  currentPosition: null,
  stations: [],
  clearedStation: null,
  error: null,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...INITIAL_NON_DIFFICULTY,
  difficulty: DIFFICULTY_PRESETS.normal,

  setDifficulty: (key) => set({ difficulty: DIFFICULTY_PRESETS[key] }),

  start: (spawn, stations) => {
    const { difficulty } = get();
    set({
      status: 'playing',
      fuel: difficulty.startFuel,
      elapsedMs: 0,
      moveCount: 0,
      spawn,
      currentPosition: spawn,
      stations,
      clearedStation: null,
      error: null,
    });
  },

  setLoading: () => set({ status: 'loading', error: null }),

  setError: (msg) => set({ status: 'idle', error: msg }),

  tick: (deltaMs) => {
    const { status, fuel, elapsedMs, difficulty } = get();
    if (status !== 'playing') return;
    const nextFuel = fuelTickByTime(fuel, deltaMs / 1000, difficulty.fuelPerSecond);
    if (fuelIsEmpty(nextFuel)) {
      set({ fuel: 0, elapsedMs: elapsedMs + deltaMs, status: 'failed' });
      return;
    }
    set({ fuel: nextFuel, elapsedMs: elapsedMs + deltaMs });
  },

  consumeMove: () => {
    const { status, fuel, moveCount, difficulty } = get();
    if (status !== 'playing') return;
    const nextFuel = fuelConsumeOnMove(fuel, difficulty.fuelPerMove);
    if (fuelIsEmpty(nextFuel)) {
      set({ fuel: 0, moveCount: moveCount + 1, status: 'failed' });
      return;
    }
    set({ fuel: nextFuel, moveCount: moveCount + 1 });
  },

  updatePosition: (pos) => {
    if (get().status !== 'playing') return;
    set({ currentPosition: pos });
  },

  declareArrival: () => {
    const { status, currentPosition, stations, difficulty } = get();
    if (status !== 'playing' || !currentPosition) {
      return { ok: false, distanceM: Infinity, station: null };
    }
    const check = findArrival(currentPosition, stations, difficulty.arrivalRadiusM);
    if (check.station) {
      set({ status: 'cleared', clearedStation: check.station });
      return { ok: true, distanceM: check.nearestDistanceM, station: check.station };
    }
    return { ok: false, distanceM: check.nearestDistanceM, station: null };
  },

  reset: () =>
    set({
      ...INITIAL_NON_DIFFICULTY,
      difficulty: get().difficulty,
    }),
}));
