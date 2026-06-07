import { haversineDistance, type LatLng } from './geo';
import type { GasStation } from './store';

export interface ArrivalCheck {
  station: GasStation | null;
  nearestDistanceM: number;
}

export function findArrival(
  current: LatLng,
  stations: GasStation[],
  radiusM: number,
): ArrivalCheck {
  let nearest: GasStation | null = null;
  let nearestDist = Infinity;
  for (const s of stations) {
    const d = haversineDistance(current, s.position);
    if (d < nearestDist) {
      nearestDist = d;
      nearest = s;
    }
  }
  return {
    station: nearest && nearestDist <= radiusM ? nearest : null,
    nearestDistanceM: nearestDist,
  };
}
