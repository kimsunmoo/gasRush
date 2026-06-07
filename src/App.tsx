import { useEffect, useState } from 'react';
import { Roadview } from './components/Roadview';
import { HUD } from './components/HUD';
import { DifficultySelector } from './components/DifficultySelector';
import { useFuelTick } from './hooks/useFuelTick';
import { useGameStore } from './game/store';
import { generateSpawn } from './game/spawn';

export default function App() {
  const status = useGameStore((s) => s.status);
  const error = useGameStore((s) => s.error);
  const clearedStation = useGameStore((s) => s.clearedStation);
  const start = useGameStore((s) => s.start);
  const setLoading = useGameStore((s) => s.setLoading);
  const setError = useGameStore((s) => s.setError);
  const declareArrival = useGameStore((s) => s.declareArrival);
  const reset = useGameStore((s) => s.reset);

  const [panoId, setPanoId] = useState<number | null>(null);
  const [tooFarMsg, setTooFarMsg] = useState<string | null>(null);

  useFuelTick();

  useEffect(() => {
    if (import.meta.env.DEV) {
      (window as unknown as { __gas: unknown }).__gas = { store: useGameStore };
    }
  }, []);

  const tryDeclare = () => {
    const r = declareArrival();
    if (!r.ok) {
      const d = Number.isFinite(r.distanceM) ? Math.round(r.distanceM) : null;
      setTooFarMsg(d !== null ? `아직 멀어요 — 최근접 주유소까지 ${d}m` : '도달 가능한 주유소가 없습니다');
      setTimeout(() => setTooFarMsg(null), 1500);
    }
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      tryDeclare();
    };
    // Capture phase + both window and document — runs before Kakao Roadview's
    // own listeners which are attached to its container element.
    window.addEventListener('keydown', onKey, { capture: true });
    document.addEventListener('keydown', onKey, { capture: true });
    return () => {
      window.removeEventListener('keydown', onKey, { capture: true });
      document.removeEventListener('keydown', onKey, { capture: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const startRound = async () => {
    setLoading();
    try {
      const result = await generateSpawn();
      setPanoId(result.panoId);
      start(result.position, result.stations);
      console.info('[spawn]', result);
    } catch (err) {
      console.error('[spawn] failed', err);
      setError(err instanceof Error ? err.message : 'spawn failed');
    }
  };

  return (
    <main className="fixed inset-0 overflow-hidden bg-black text-white">
      {panoId !== null && <Roadview panoId={panoId} />}
      <HUD />

      {status === 'playing' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex justify-center">
          <button
            type="button"
            onClick={tryDeclare}
            className="pointer-events-auto rounded-lg bg-fuel-high px-6 py-3 font-bold text-black shadow-lg transition hover:scale-105"
          >
            ⛽ 주유소 도착! (Space)
          </button>
        </div>
      )}

      {tooFarMsg && (
        <div className="pointer-events-none fixed inset-x-0 top-1/2 z-30 flex justify-center">
          <div className="rounded-lg bg-black/80 px-6 py-3 text-lg font-semibold text-white">
            {tooFarMsg}
          </div>
        </div>
      )}

      {(status === 'idle' || status === 'loading') && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <h1 className="text-5xl font-bold tracking-wide">GAS RUSH</h1>
            <p className="mt-2 text-sm text-white/60">
              로드뷰만으로 주유소를 찾아 달려라
            </p>
            <DifficultySelector />
            <button
              type="button"
              onClick={startRound}
              disabled={status === 'loading'}
              className="mt-6 rounded-lg bg-fuel-high px-6 py-3 font-bold text-black transition disabled:opacity-50"
            >
              {status === 'loading' ? '스폰 중…' : 'START'}
            </button>
            {error && (
              <p className="mt-4 text-sm text-fuel-low">에러: {error}</p>
            )}
          </div>
        </div>
      )}

      {status === 'cleared' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-fuel-high">CLEARED!</h2>
            <p className="mt-2 text-lg text-white/80">
              {clearedStation?.name ?? '주유소'} 도착
            </p>
            <p className="mt-1 text-sm text-white/50">
              브랜드: {clearedStation?.brand ?? '-'}
            </p>
            <button
              type="button"
              onClick={() => reset()}
              className="mt-8 rounded-lg bg-fuel-high px-6 py-3 font-bold text-black"
            >
              메인으로
            </button>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-fuel-low">GAME OVER</h2>
            <p className="mt-2 text-sm text-white/60">연료가 소진되었습니다</p>
            <button
              type="button"
              onClick={() => reset()}
              className="mt-8 rounded-lg bg-white/20 px-6 py-3 font-bold text-white"
            >
              메인으로
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
