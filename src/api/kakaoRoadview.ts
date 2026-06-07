import { loadKakaoMaps } from './kakaoSdk';
import type { LatLng } from '../game/geo';

export async function getNearestPanoId(
  position: LatLng,
  radiusM = 50,
): Promise<number | null> {
  const maps = await loadKakaoMaps();
  const client = new maps.RoadviewClient();
  const latLng = new maps.LatLng(position.lat, position.lng);
  return new Promise((resolve) => {
    client.getNearestPanoId(latLng, radiusM, (panoId) => {
      resolve(panoId);
    });
  });
}

export interface MountRoadviewArgs {
  container: HTMLElement;
  position: LatLng;
  panoId: number;
  onPositionChanged?: (pos: LatLng) => void;
}

export interface MountedRoadview {
  destroy: () => void;
}

export async function mountRoadview(
  args: MountRoadviewArgs,
): Promise<MountedRoadview> {
  const maps = await loadKakaoMaps();
  // Track which DOM nodes existed before this instance — destroy removes only the new ones.
  // Prevents a stale "destroy" from wiping a freshly mounted Roadview on the same container
  // (race possible under React StrictMode double-effect or rapid re-mount).
  const preExistingChildren = new Set<ChildNode>(
    Array.from(args.container.childNodes),
  );

  const latLng = new maps.LatLng(args.position.lat, args.position.lng);
  const roadview = new maps.Roadview(args.container);
  roadview.setPanoId(args.panoId, latLng);

  let listenerActive = true;
  if (args.onPositionChanged) {
    maps.event.addListener(roadview, 'position_changed', () => {
      if (!listenerActive) return;
      try {
        const p = roadview.getPosition();
        args.onPositionChanged!({ lat: p.getLat(), lng: p.getLng() });
      } catch (err) {
        console.error('[Roadview] position_changed handler threw', err);
      }
    });
  }

  return {
    destroy: () => {
      listenerActive = false;
      try {
        for (const child of Array.from(args.container.childNodes)) {
          if (!preExistingChildren.has(child)) {
            args.container.removeChild(child);
          }
        }
      } catch (err) {
        console.error('[Roadview] destroy threw', err);
      }
    },
  };
}
