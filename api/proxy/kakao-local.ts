export const config = { runtime: 'edge' };

const KAKAO_URL = 'https://dapi.kakao.com/v2/local/search/category.json';

function isFiniteNumeric(s: string | null): s is string {
  if (s === null) return false;
  const n = Number(s);
  return Number.isFinite(n);
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return jsonError(405, 'Method Not Allowed');
  }

  const key = process.env.KAKAO_REST_KEY;
  if (!key) {
    return jsonError(500, 'KAKAO_REST_KEY not set on server');
  }

  const { searchParams } = new URL(req.url);
  const x = searchParams.get('x');
  const y = searchParams.get('y');
  const radius = searchParams.get('radius') ?? '500';

  if (!isFiniteNumeric(x) || !isFiniteNumeric(y) || !isFiniteNumeric(radius)) {
    return jsonError(400, 'invalid x/y/radius');
  }

  const url = new URL(KAKAO_URL);
  url.searchParams.set('category_group_code', 'OL7');
  url.searchParams.set('x', x);
  url.searchParams.set('y', y);
  url.searchParams.set('radius', radius);
  url.searchParams.set('sort', 'distance');
  url.searchParams.set('size', '15');

  const upstream = await fetch(url, {
    headers: { Authorization: `KakaoAK ${key}` },
  });

  const body = await upstream.text();
  return new Response(body, {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') ?? 'application/json',
      'cache-control': 's-maxage=60, stale-while-revalidate=30',
    },
  });
}

function jsonError(status: number, message: string): Response {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}
