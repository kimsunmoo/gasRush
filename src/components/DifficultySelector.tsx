import { useGameStore } from '../game/store';
import {
  DIFFICULTY_PRESETS,
  estimateTimeBudgetSec,
  type DifficultyKey,
} from '../game/difficulty';

const ORDER: DifficultyKey[] = ['easy', 'normal', 'hard'];

export function DifficultySelector() {
  const difficulty = useGameStore((s) => s.difficulty);
  const setDifficulty = useGameStore((s) => s.setDifficulty);

  return (
    <div className="mt-6 flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {ORDER.map((key) => {
          const cfg = DIFFICULTY_PRESETS[key];
          const active = difficulty.key === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setDifficulty(key)}
              className={`rounded-lg border-2 px-4 py-2 font-bold transition ${
                active
                  ? 'border-fuel-high bg-fuel-high/20 text-fuel-high'
                  : 'border-white/20 bg-white/5 text-white/70 hover:border-white/40'
              }`}
            >
              {cfg.label}
              <span className="ml-2 font-mono text-xs text-white/60">
                {formatTime(estimateTimeBudgetSec(cfg))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="text-xs text-white/50">
        도달 반경 {difficulty.arrivalRadiusM}m · 스폰{' '}
        {difficulty.spawnMinDistanceM}–{difficulty.spawnSearchRadiusM}m (공통) ·
        이동 페널티 −{difficulty.fuelPerMove}%/노드
      </div>
    </div>
  );
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}
