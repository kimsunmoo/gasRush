import { useGameStore } from '../game/store';

function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
  const s = (totalSec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function fuelColor(fuel: number): string {
  if (fuel > 60) return 'bg-fuel-high';
  if (fuel > 30) return 'bg-fuel-mid';
  return 'bg-fuel-low';
}

export function HUD() {
  const fuel = useGameStore((s) => s.fuel);
  const elapsedMs = useGameStore((s) => s.elapsedMs);
  const status = useGameStore((s) => s.status);
  const difficulty = useGameStore((s) => s.difficulty);

  if (status === 'idle' || status === 'loading') return null;

  const lowFuel = fuel <= 30;

  return (
    <>
      {lowFuel && (
        <div className="pointer-events-none fixed inset-0 z-10 ring-[16px] ring-inset ring-red-600/40" />
      )}

      <div className="pointer-events-none fixed left-4 top-4 z-20 flex items-center gap-3 rounded-lg bg-black/60 px-4 py-2 backdrop-blur">
        <span className="text-xl">⛽</span>
        <div className="h-3 w-56 overflow-hidden rounded-full bg-white/20">
          <div
            className={`h-full transition-[width] duration-200 ${fuelColor(fuel)}`}
            style={{ width: `${fuel}%` }}
          />
        </div>
        <span className="font-mono text-sm tabular-nums">
          {fuel.toFixed(0)}%
        </span>
      </div>

      <div className="pointer-events-none fixed right-4 top-4 z-20 flex items-center gap-3 rounded-lg bg-black/60 px-4 py-2 backdrop-blur">
        <span className="text-xs uppercase tracking-wider text-white/50">
          {difficulty.label}
        </span>
        <span className="font-mono text-lg tabular-nums">
          ⏱ {formatTime(elapsedMs)}
        </span>
      </div>
    </>
  );
}
