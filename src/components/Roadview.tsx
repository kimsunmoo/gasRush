import { useEffect, useRef } from 'react';
import { loadKakaoMaps } from '../api/kakaoSdk';
import { useGameStore } from '../game/store';

interface Props {
  panoId: number;
}

export function Roadview({ panoId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const roadviewRef = useRef<kakao.maps.Roadview | null>(null);
  const listenerAttachedRef = useRef(false);
  const consumeMove = useGameStore((s) => s.consumeMove);
  const updatePosition = useGameStore((s) => s.updatePosition);
  const spawn = useGameStore((s) => s.spawn);

  useEffect(() => {
    if (!containerRef.current || !spawn) return;
    let cancelled = false;

    loadKakaoMaps()
      .then((maps) => {
        if (cancelled || !containerRef.current) return;

        // Kakao SDK: a second `new Roadview(container)` on the same page does not
        // render. Create the instance once per page lifetime and reuse via setPanoId.
        if (!roadviewRef.current) {
          roadviewRef.current = new maps.Roadview(containerRef.current);
        }

        if (!listenerAttachedRef.current && roadviewRef.current) {
          maps.event.addListener(roadviewRef.current, 'position_changed', () => {
            try {
              if (!roadviewRef.current) return;
              const p = roadviewRef.current.getPosition();
              updatePosition({ lat: p.getLat(), lng: p.getLng() });
              consumeMove();
            } catch (err) {
              console.error('[Roadview] position handler threw', err);
            }
          });
          listenerAttachedRef.current = true;
        }

        roadviewRef.current.setPanoId(
          panoId,
          new maps.LatLng(spawn.lat, spawn.lng),
        );
      })
      .catch((err) => {
        console.error('[Roadview] mount/update failed', err);
      });

    return () => {
      cancelled = true;
    };
  }, [panoId, spawn, consumeMove, updatePosition]);

  return <div ref={containerRef} className="fixed inset-0 z-0 bg-black" />;
}
