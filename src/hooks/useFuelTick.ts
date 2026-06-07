import { useEffect } from 'react';
import { useGameStore } from '../game/store';

export function useFuelTick() {
  const status = useGameStore((s) => s.status);
  const tick = useGameStore((s) => s.tick);

  useEffect(() => {
    if (status !== 'playing') return;

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (ts: number) => {
      const delta = ts - lastTs;
      lastTs = ts;

      if (document.visibilityState === 'visible') {
        tick(delta);
      }

      rafId = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        lastTs = performance.now();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [status, tick]);
}
