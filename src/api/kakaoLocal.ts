import type { GasStation } from '../game/store';

interface KakaoLocalRawDoc {
  id: string;
  place_name: string;
  category_name: string;
  x: string;
  y: string;
  distance: string;
}

interface KakaoLocalResponse {
  meta: { total_count: number; pageable_count: number; is_end: boolean };
  documents: KakaoLocalRawDoc[];
}

function inferBrand(name: string): string {
  if (name.includes('SK')) return 'SK';
  if (name.includes('GS')) return 'GS';
  if (name.includes('S-OIL') || name.includes('에쓰오일')) return 'S-OIL';
  if (name.includes('현대오일') || name.includes('오일뱅크')) return '현대';
  if (name.includes('알뜰')) return '알뜰';
  return '기타';
}

export interface NearbyStations {
  stations: GasStation[];
  nearestDistanceM: number | null;
}

export async function searchNearbyGasStations(
  center: { lat: number; lng: number },
  radiusM = 500,
): Promise<NearbyStations> {
  const params = new URLSearchParams({
    x: center.lng.toString(),
    y: center.lat.toString(),
    radius: radiusM.toString(),
  });

  const res = await fetch(`/api/proxy/kakao-local?${params}`);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Kakao Local API ${res.status}: ${body || res.statusText}`);
  }
  const data = (await res.json()) as KakaoLocalResponse;

  const stations: GasStation[] = data.documents.map((d) => ({
    id: d.id,
    name: d.place_name,
    brand: inferBrand(d.place_name),
    position: { lat: parseFloat(d.y), lng: parseFloat(d.x) },
  }));

  const nearestDistanceM =
    data.documents.length > 0 ? parseFloat(data.documents[0].distance) : null;

  return { stations, nearestDistanceM };
}
