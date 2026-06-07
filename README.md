# ⛽ GAS RUSH

> 로드뷰만으로 주유소를 찾아 달리는 속도전 웹게임

연료가 떨어지기 전, **지도 없이 카카오 로드뷰만 보고 가장 가까운 주유소를 찾아라.**
GeoGuessr가 "내가 어디 있지?"를 푸는 게임이라면, GAS RUSH는 **"여기서 주유소까지 어떻게 가지?"** 를 푸는 게임입니다.

---

## 🎮 게임 플레이

```
[수도권/광역시 도로 위 랜덤 스폰]
   ↓
[로드뷰로 주변 관찰: 간판 · 표지판 · 지형 단서 수집]
   ↓
[방향 결정 → 다음 노드로 이동]
   ↓
[연료 게이지 감소 / 이동 페널티]
   ↓
[주유소 30m 이내 도달 → Space로 도착 선언 → 클리어]
```

### 조작

| 입력 | 동작 |
|---|---|
| 마우스 드래그 | 시점 360° 회전 |
| 클릭(앞쪽 화살표) | 다음 노드로 이동 |
| `Space` | "주유소 도착!" 선언 |

### 난이도

| | 시작 연료 | 시간 차감 | 이동 페널티 | 제한 시간(체감) |
|---|---|---|---|---|
| **쉬움** | 100% | 0.33%/초 | −0.3%/노드 | ~5분 |
| **보통** | 100% | 0.55%/초 | −0.5%/노드 | ~3분 |
| **어려움** | 100% | 1.67%/초 | −0.7%/노드 | ~1분 |

- 도달 반경: **30m**
- 스폰 조건: 주변 500m 이내 주유소 1개 이상 + 최근접 주유소까지 100m 이상

---

## 🛠 기술 스택

- **Frontend**: React 18 + TypeScript + Vite 5
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Map / Roadview**: Kakao Maps SDK (Roadview) — 클라이언트 직접 호출 (도메인 등록으로 보호)
- **POI**: Kakao Local API (`category_group_code=OL7` 주유소) — 서버리스 프록시 함수 경유 (REST 키 서버 보관)

```
api/
└── proxy/
    └── kakao-local.ts   # 서버리스 프록시 (Kakao REST 키 서버 보관)
src/
├── api/             # 프록시 호출 래퍼
├── components/      # UI (HUD, 난이도 선택기, 로드뷰 마운트 등)
├── data/            # 스폰 지역 가중치 테이블
├── game/            # Zustand 게임 스토어 · 연료 로직 · 좌표 유틸
├── hooks/           # 게임 루프(rAF) 등
└── main.tsx
```

---

## 🚀 시작하기

### 1. 카카오 개발자 키 발급

[카카오 개발자 콘솔](https://developers.kakao.com/) → 내 애플리케이션 → 새 애플리케이션
- **JavaScript 키** (로드뷰 SDK용)
- **REST API 키** (Local API 카테고리 검색용)
- 플랫폼 → Web → 사이트 도메인에 `http://localhost:5173` 등록

### 2. 환경 변수 설정

```bash
cp .env.example .env.local
```

`.env.local` 채우기:
```env
VITE_KAKAO_JS_KEY=발급받은_JavaScript_키   # 클라이언트 (로드뷰 SDK)
KAKAO_REST_KEY=발급받은_REST_API_키        # 서버 전용 (서버리스 프록시)
```

### 3. 개발 서버 실행

**로컬에서 프록시 함수까지 함께 띄우려면 배포 플랫폼 CLI 사용을 권장합니다.** 예: Vercel을 쓴다면
```bash
npm install
npm i -g vercel       # 최초 1회
vercel link           # 프로젝트 연결
vercel dev            # Vite + /api/* 함수 동시 실행
```

함수 호출이 필요 없는 UI 작업만 한다면 기존 방식도 OK:
```bash
npm run dev           # → http://localhost:5173 (단, /api/proxy/kakao-local 은 404)
```

### 4. 빌드

```bash
npm run build      # tsc + vite build → dist/
npm run preview    # 빌드 결과 로컬 미리보기
npm run typecheck  # 타입 체크만
```

### 5. Vercel 배포

1. https://vercel.com → New Project → 이 저장소 import (Vite 자동 감지)
2. **Settings → Environment Variables** 에서 등록 (Production / Preview / Development 모두 체크):
   - `VITE_KAKAO_JS_KEY`
   - `KAKAO_REST_KEY`
3. 카카오 개발자 콘솔 → 플랫폼 → Web → 사이트 도메인에 `https://*.vercel.app` 또는 발급된 도메인 등록
4. `api/proxy/kakao-local.ts` 는 Vercel이 자동으로 Edge Function으로 배포 (`/api/proxy/kakao-local`)

---

## ⚠️ 보안 노트

- **REST 키**: 서버리스 프록시 함수(`api/proxy/kakao-local.ts`)에서만 사용되며 클라이언트 번들에 포함되지 않습니다. 카카오 콘솔에서 **허용 IP 제한**을 두려면 프록시 함수의 출구 IP 범위를 등록해야 합니다(서버리스라 IP가 변동될 수 있음 — 일반적으론 비워두고 도메인 보호에 의존).
- **JS SDK 키**: 로드뷰 SDK 로드용으로 `index.html`에 인라인됩니다. **카카오 콘솔의 사이트 도메인 등록**으로 보호하세요.
- `.env.local`, `dist/`, `node_modules`는 `.gitignore`로 제외되어 있습니다.
- 프록시 엔드포인트(`/api/proxy/kakao-local`)는 공개되어 있으므로 트래픽 폭주 우려 시 플랫폼 제공 Rate Limiting 또는 자체 토큰 검증 추가 검토.

---

## 📜 라이선스

MIT (개인 프로젝트 — 자유롭게 사용/수정 가능)
