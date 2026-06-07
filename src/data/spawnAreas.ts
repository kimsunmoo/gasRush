export interface SpawnArea {
  name: string;
  latMin: number;
  latMax: number;
  lngMin: number;
  lngMax: number;
  weight: number;
}

export const SPAWN_AREAS: SpawnArea[] = [
  { name: 'Seoul', latMin: 37.45, latMax: 37.66, lngMin: 126.82, lngMax: 127.18, weight: 30 },
  { name: 'Incheon', latMin: 37.40, latMax: 37.55, lngMin: 126.55, lngMax: 126.78, weight: 8 },
  { name: 'Gyeonggi-South', latMin: 37.20, latMax: 37.45, lngMin: 126.85, lngMax: 127.30, weight: 18 },
  { name: 'Busan', latMin: 35.08, latMax: 35.25, lngMin: 128.95, lngMax: 129.20, weight: 12 },
  { name: 'Daegu', latMin: 35.80, latMax: 35.92, lngMin: 128.50, lngMax: 128.70, weight: 8 },
  { name: 'Gwangju', latMin: 35.10, latMax: 35.22, lngMin: 126.78, lngMax: 126.95, weight: 6 },
  { name: 'Daejeon', latMin: 36.28, latMax: 36.42, lngMin: 127.30, lngMax: 127.48, weight: 6 },
  { name: 'Ulsan', latMin: 35.50, latMax: 35.62, lngMin: 129.20, lngMax: 129.40, weight: 4 },
];

export function pickWeightedArea(rand: () => number = Math.random): SpawnArea {
  const total = SPAWN_AREAS.reduce((sum, a) => sum + a.weight, 0);
  let r = rand() * total;
  for (const area of SPAWN_AREAS) {
    r -= area.weight;
    if (r <= 0) return area;
  }
  return SPAWN_AREAS[0];
}

export function randomPointIn(
  area: SpawnArea,
  rand: () => number = Math.random,
): { lat: number; lng: number } {
  return {
    lat: area.latMin + rand() * (area.latMax - area.latMin),
    lng: area.lngMin + rand() * (area.lngMax - area.lngMin),
  };
}
