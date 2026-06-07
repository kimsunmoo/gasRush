import { searchNearbyGasStations } from '../api/kakaoLocal';
import { getNearestPanoId } from '../api/kakaoRoadview';
import { pickWeightedArea, randomPointIn } from '../data/spawnAreas';
import type { LatLng } from './geo';
import { useGameStore, type GasStation } from './store';

const FALLBACK: LatLng = { lat: 37.4979, lng: 127.0276 };
const MAX_ATTEMPTS = 10;
const PANO_RADIUS_M = 50;

export interface SpawnResult {
  position: LatLng;
  panoId: number;
  stations: GasStation[];
  attempts: number;
  fallback: boolean;
}

export async function generateSpawn(): Promise<SpawnResult> {
  const difficulty = useGameStore.getState().difficulty;
  const searchRadiusM = difficulty.spawnSearchRadiusM;
  const minDistanceM = difficulty.spawnMinDistanceM;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const area = pickWeightedArea();
    const candidate = randomPointIn(area);

    let nearby;
    try {
      nearby = await searchNearbyGasStations(candidate, searchRadiusM);
    } catch (err) {
      console.warn(`[spawn] attempt ${attempt} local API failed`, err);
      continue;
    }

    if (
      nearby.stations.length === 0 ||
      nearby.nearestDistanceM === null ||
      nearby.nearestDistanceM < minDistanceM
    ) {
      continue;
    }

    const panoId = await getNearestPanoId(candidate, PANO_RADIUS_M);
    if (panoId === null) continue;

    return {
      position: candidate,
      panoId,
      stations: nearby.stations,
      attempts: attempt,
      fallback: false,
    };
  }

  const fallbackPano = await getNearestPanoId(FALLBACK, PANO_RADIUS_M);
  if (fallbackPano === null) {
    throw new Error('Fallback spawn has no roadview pano');
  }
  const fallbackNearby = await searchNearbyGasStations(FALLBACK, searchRadiusM);
  return {
    position: FALLBACK,
    panoId: fallbackPano,
    stations: fallbackNearby.stations,
    attempts: MAX_ATTEMPTS,
    fallback: true,
  };
}
