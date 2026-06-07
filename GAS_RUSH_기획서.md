# 게임 기획서: GAS RUSH (가제)

> 로드뷰만으로 주유소를 찾아 달리는 속도전 웹게임

**문서 버전:** v0.3 (구현용)
**최종 수정:** 2026-05-26
**용도:** Claude Code 등 AI 코딩 에이전트에 전달하여 MVP 구현 착수

---

## 1. 게임 개요

| 항목 | 내용 |
|---|---|
| **장르** | 캐주얼 / 속도전 / 위치 탐색 |
| **플랫폼** | PC 웹 브라우저 (Chrome, Edge, Safari) / 모바일 반응형 고려 |
| **플레이 시간** | 1라운드 1~3분, 세션당 5~10분 (3라운드 기준) |
| **타겟 유저** | GeoGuessr 류 위치 추리 게임 팬, 캐주얼 퍼즐 유저, 한국 도시 탐방 좋아하는 20~40대 |
| **핵심 한 줄** | "연료가 떨어지기 전, 로드뷰만 보고 가장 가까운 주유소를 찾아라" |

---

## 2. 핵심 컨셉 & 차별점

### 게임의 진짜 재미

GeoGuessr가 "내가 어디 있지?"를 푸는 게임이라면, 이 게임은 **"여기서 주유소까지 어떻게 가지?"** 를 푸는 게임입니다. 위치 추리가 아니라 **방향 감각과 도시 단서 해석**이 핵심 능력입니다.

### 차별 포인트

- **지도 없음**: 미니맵, 나침반 모두 제거. 오직 1인칭 로드뷰 시점.
- **목적지가 명확**: "주유소"라는 누구나 아는 시각적 단서(간판, 캐노피, 색상 로고)를 찾는 즐거움
- **연료 게이지 = 컨셉 일치형 타이머**: 단순 시간 제한이 아니라 테마와 일치하는 긴장 장치
- **방향 단서 게임화**: 표지판, 도로 번호, 상점 간판, 산/강 같은 지형지물이 모두 힌트

---

## 3. 핵심 게임 루프

```
[랜덤 위치 스폰]
   ↓
[로드뷰로 주변 관찰: 간판/표지판/지형 단서 수집]
   ↓
[방향 결정 → 로드뷰 이동(클릭/화살표)]
   ↓
[연료 게이지 감소 / 점수 누적]
   ↓
[주유소 도달 → 좌표 검증 → 라운드 클리어]
   ↓
[점수 정산 → 다음 라운드 or 결과 화면]
```

**1세션 = 3라운드** (MVP 기준). 누적 점수로 랭킹 등록. 시즌2부터 5라운드 모드 추가.

---

## 4. 상세 시스템

### 4-1. 시작 위치

- MVP: **수도권 + 6대 광역시 도로 위 랜덤** 스폰 (전국은 시즌2)
- 필터링 조건:
  - 고속도로 한복판 (탈출구 없음) → 제외
  - 주유소 POI 반경 100m 이내 → 재추첨 (난이도 확보)
  - 주변 500m 이내 주유소 0개 → 재추첨 (도달 가능성 확보)

### 4-2. 조작

| 입력 | 동작 |
|---|---|
| 마우스 드래그 | 시점 회전(360°) |
| 클릭(앞쪽 화살표) / W / ↑ | 다음 노드로 이동 |
| 휠 / ± | 줌 인/아웃 (제한적) |
| Space | "주유소 도달!" 선언 |

### 4-3. 연료 게이지 (수정안)

**속도전 컨셉에 맞게 시간 기반으로 재설계:**

- 시작 연료: **100%**
- **시간 차감 (메인)**: 초당 -0.8% (약 2분에 소진)
- **이동 차감 (보조)**: 1노드당 -0.5%
- 0% 도달 시: **즉시 게임오버**

→ 관찰만 해도 시간이 흐르므로 빠른 의사결정 유도. 이동 페널티는 낮춰 적극적 탐색 장려.

### 4-4. 점수 산정

```
라운드 점수 = (잔여 연료 % × 10) + 시간 보너스 + 난이도 배수
```

- 잔여 연료 80% 클리어 = 800점 + 보너스
- 빠른 클리어 + 정확한 방향 선택 = 고득점

### 4-5. 도달 판정

- 카카오 로컬 API로 주유소 POI 좌표 사전 확보
- 플레이어 현재 노드 좌표 vs 가장 가까운 주유소 좌표
- **반경 30m 이내 + Space 키 입력** = 클리어
- 시야에 주유소가 보여도 좌표 밖이면 미인정 (오인식 방지)

### 4-6. 힌트 시스템

- 라운드당 힌트 2회 사용 가능 (연료 -10% 소모)
  - **힌트 1**: 가장 가까운 주유소 방향 화살표 1초 표시
  - **힌트 2**: 가장 가까운 주유소까지 직선거리 km 표시
- 힌트 미사용 클리어 시 **NO HINT 보너스** 부여

---

## 5. 모드 설계

| 모드 | 설명 | 타겟 | MVP 포함 |
|---|---|---|---|
| **클래식** | 3라운드, 수도권+광역시 랜덤 | 첫 진입 유저 | ✅ |
| **데일리 챌린지** | 모든 유저 동일 위치 5개, 24시간 랭킹 | 리텐션 핵심 | ✅ |
| **시티 러시** | 단일 도시 한정, 주유소 밀도 ↑ | 라이트 유저 | ❌ |
| **헬 모드** | 시골/산간, 연료 절반 | 하드코어 | ❌ |
| **듀얼** | 같은 위치 동시 시작, 1:1 대결 | 멀티 확장 | ❌ |

---

## 6. UI/UX 화면 구성

```
┌──────────────────────────────────────────┐
│  ⛽ 연료 [████████░░] 78%   ⏱ 01:23       │  ← 상단 HUD
│                                           │
│                                           │
│         [   로드뷰 화면   ]               │
│           ← ↑ →  ↓                        │  ← 이동 화살표
│                                           │
│                                           │
│  [💡힌트]              [⛽ 주유소 도착!]   │  ← 하단 액션
└──────────────────────────────────────────┘
```

- **미니맵 절대 없음** (컨셉의 핵심)
- 나침반도 기본 미제공
- 색약 대응 옵션 (HUD 컬러 팔레트 선택)

### 사운드 디자인

- 엔진 BGM (로드뷰 이동 시 가속음)
- 연료 30% 이하 시 경고음 + 화면 가장자리 붉은 비네팅
- 주유소 도달 시 "삑-" 주유 사운드 + 점수 효과음
- 라운드 실패 시 엔진 정지 사운드

---

## 7. 진행/보상 구조

- **레벨 시스템**: 누적 XP로 1~50레벨, 칭호 ("초보 운전자" → "기름 사냥꾼" → "주유소 마스터")
- **업적**: "연료 100%로 클리어", "강원도에서 살아남기", "10초 안에 발견" 등
- **랭킹**: 일간/주간/시즌. 데일리 챌린지가 메인 랭킹 콘텐츠
- **스킨/테마**: HUD 색상, 차량 아이콘 커스터마이징 (수익 모델 연결)

---

## 8. 기술 스택

| 영역 | 기술 |
|---|---|
| 프론트엔드 | React + TypeScript |
| 로드뷰 | 카카오맵 Roadview API (한국 커버리지 ↑) 또는 네이버 거리뷰 API |
| 백엔드 | Node.js / Firebase |
| 위치 검증 | 카카오 로컬 API (주유소 POI 검색) |
| 배포 | Vercel / Cloudflare Pages |

**최대 리스크**: 로드뷰 API의 상업적 이용 약관. 카카오/네이버 모두 이용 한도, 광고 제한, 게임 용도 허용 여부를 사전 검토해야 함.

---

## 9. 수익 모델 (단계적)

1. **MVP**: 무료, 광고 없음 (유저 확보 우선)
2. **1차**: 라운드 사이 배너 광고, 힌트 보충 광고 시청
3. **2차**: 광고 제거 + 무제한 힌트 패키지 (월 2,900원)
4. **3차**: 코스메틱(HUD/스킨), 시즌패스
5. **장기**: B2B — 주유소 브랜드 PPL (특정 브랜드 발견 시 보너스 등)

---

## 10. MVP 범위 (4~6주)

**포함**

- 1개 모드 (클래식, 수도권+광역시 랜덤)
- 3라운드 1세션
- 연료 시스템 (시간 기반), 점수, 결과 화면
- **데일리 챌린지 포함** (시드 고정 5개 위치)
- 로컬 랭킹 (브라우저 저장)
- 회원가입 없이 닉네임만
- 반응형 레이아웃 (모바일 뷰포트 대응)

**제외**

- 멀티플레이, 업적, 결제, 시티/헬 모드, 회원 계정

---

## 11. SWOT 분석

### S — Strengths (강점)

- **컨셉의 명확성**: 한 문장에 즉시 이해됨. 마케팅 카피로 그대로 사용 가능
- **컨셉-메커닉 일치**: 연료 게이지가 테마와 시스템에 자연스럽게 녹아듦
- **낮은 진입장벽**: 주유소는 누구나 알아보는 시각 단서. 학습 곡선이 거의 0
- **가벼운 개발 리소스**: 3D 렌더링·물리 엔진 불필요, 웹 프론트만으로 구현 가능
- **한국 특화 강점**: 한국 로드뷰 커버리지는 세계 최고 수준. 골목길까지 촘촘함

### W — Weaknesses (약점)

- **단일 컨텐츠 의존성**: "주유소 찾기" 하나로 반복 플레이가 될지 미지수
- **API 종속**: 카카오/네이버에 100% 의존. 약관 변경·요금 인상 시 게임이 멈춤
- **랜덤성의 양면**: 운에 따라 너무 쉽거나 너무 어려운 라운드 발생 가능
- **콘텐츠 통제력 0**: 새로운 맵을 만들 수 없음. 카카오가 주는 것만 사용
- **시각 의존 극단**: 색약 유저 배려, 저시력 유저 접근성 거의 불가능

### O — Opportunities (기회)

- **GeoGuessr 팬덤 흡수**: 글로벌 시장이 검증됨. 한국형 파생 장르는 비어있음
- **유튜브·트위치 친화**: 1인칭, 짧은 라운드, 실패가 웃긴 구조 → 스트리머 콘텐츠 최적
- **B2B 확장**: SK에너지, GS칼텍스, 현대오일뱅크 PPL 자연스럽게 결합
- **시즌제 확장**: "편의점 찾기", "맥도날드 찾기" 등 같은 메커닉으로 IP 확장
- **교육·관광 연계**: 한국 도시 탐방, 지역 학습 콘텐츠로 변형 여지

### T — Threats (위협)

- **API 정책 리스크 (최대)**: 카카오/네이버가 게임 용도 상업 이용을 막거나 요금 부과 시 사업 중단
- **대형 플랫폼 모방 진입**: 카카오/네이버가 직접 유사 게임을 만들면 즉시 도태
- **저작권·초상권 이슈**: 로드뷰에 찍힌 간판·차량·사람 분쟁 가능성
- **GeoGuessr 짝퉁 인식**: 차별 포인트(연료, 목적지 명확)를 마케팅에서 강조 필요
- **광고 수익 모델 한계**: 캐주얼 웹게임 광고 단가 낮음, 코스메틱 수익화 약함

---

## 12. 리스크 & 검증 항목

| 리스크 | 검증 방법 |
|---|---|
| 로드뷰 API 상업적 사용 가능? | 카카오/네이버에 사전 정식 문의 (1순위) |
| 너무 어려워서 1라운드 이탈? | 친구 5명 플레이 테스트, 평균 클리어율 60% 목표 |
| 주유소 없는 지역 스폰? | POI 밀도 기반 스폰 영역 사전 필터링 |
| 모바일 트래픽 대응? | 반응형 레이아웃부터 시작, 본격 모바일은 데이터 보고 |

---

## 13. 다음 단계

1. **이번 주**: 카카오맵 Platform 정책 페이지 + 약관 정독, 불명확하면 카카오 정식 문의
2. **2주 내**: 종이 프로토타입 (지인에게 로드뷰 띄워 "여기서 주유소 찾아봐" 시켜보기)
3. **3주 내**: 기술 프로토타입 (랜덤 위치 로드뷰 + 좌표 기반 도달 판정)
4. **4~6주**: MVP 개발
5. **MVP 완성 후**: 5명 플레이 테스트 → 피드백 → v0.3 기획

---

*기획자: [이름]*

---

# 📦 부록 A: 구현 가이드 (Claude Code 전달용)

> 이 섹션은 AI 코딩 에이전트가 MVP를 구현할 때 참고할 기술 사양입니다.
> 기획 본문(1~13장)과 충돌 시 본문이 우선합니다.

## A-1. 권장 기술 스택

```
프론트엔드:    React 18 + TypeScript + Vite
상태 관리:     Zustand (가볍고 게임 상태에 적합)
스타일링:      Tailwind CSS
로드뷰:        Kakao Maps JavaScript API v3 (Roadview)
POI 검색:      Kakao Local REST API (카테고리 코드 OL7 = 주유소)
백엔드(선택):  Firebase Firestore (랭킹 저장용, MVP는 localStorage로 대체 가능)
배포:          Vercel
```

## A-2. 필요한 API 키

```env
VITE_KAKAO_JS_KEY=         # 카카오 개발자 콘솔 → JavaScript 키
VITE_KAKAO_REST_KEY=       # REST API 키 (서버사이드 또는 빌드타임에만 사용 권장)
```

**도메인 등록 필수**: 카카오 콘솔에서 사용할 도메인(localhost 포함) 사전 등록.

## A-3. 파일 구조 제안

```
src/
├── api/
│   ├── kakaoLocal.ts          # 주유소 POI 검색 (카테고리 OL7)
│   └── kakaoRoadview.ts       # 로드뷰 객체 생성 래퍼
├── components/
│   ├── Roadview.tsx           # 로드뷰 컨테이너 (지도 제거된 순수 1인칭)
│   ├── HUD.tsx                # 연료 게이지, 타이머
│   ├── ActionBar.tsx          # 힌트 버튼, 도달 선언 버튼
│   ├── ResultScreen.tsx       # 라운드/세션 결과
│   └── DailyChallenge.tsx     # 데일리 챌린지 진입
├── game/
│   ├── store.ts               # Zustand store (게임 상태)
│   ├── fuel.ts                # 연료 차감 로직
│   ├── score.ts               # 점수 계산
│   ├── spawn.ts               # 랜덤 위치 생성 + 필터링
│   └── arrival.ts             # 도달 판정 (반경 30m)
├── data/
│   └── spawnAreas.ts          # 수도권+광역시 바운딩 박스
├── hooks/
│   └── useRoadviewControls.ts # 키보드/마우스 제어
├── App.tsx
└── main.tsx
```

## A-4. 핵심 데이터 모델 (TypeScript)

```typescript
// 좌표 (카카오는 WGS84 사용)
interface LatLng {
  lat: number;  // 위도
  lng: number;  // 경도
}

// 주유소 POI
interface GasStation {
  id: string;          // 카카오 place id
  name: string;        // 예: "SK주유소 강남점"
  brand: string;       // SK, GS, 현대, S-OIL 등
  position: LatLng;
}

// 라운드 상태
interface RoundState {
  roundIndex: number;        // 0~2 (3라운드 기준)
  spawnPosition: LatLng;     // 시작 위치
  currentPosition: LatLng;   // 현재 로드뷰 위치
  nearbyStations: GasStation[]; // 스폰 시 미리 캐싱
  fuel: number;              // 0~100
  elapsedSeconds: number;
  hintsUsed: number;         // 0~2
  status: 'playing' | 'cleared' | 'failed';
  moveCount: number;
}

// 세션 상태
interface SessionState {
  mode: 'classic' | 'daily';
  rounds: RoundState[];
  totalScore: number;
  dailySeed?: string;        // 데일리 챌린지용 (YYYY-MM-DD)
}
```

## A-5. 핵심 로직 의사코드

### 연료 차감 (game/fuel.ts)
```typescript
// requestAnimationFrame 또는 setInterval(1000ms)에서 호출
function tickFuel(state: RoundState, deltaSeconds: number): number {
  const timeCost = 0.8 * deltaSeconds;  // 초당 -0.8%
  return Math.max(0, state.fuel - timeCost);
}

function consumeFuelOnMove(state: RoundState): number {
  return Math.max(0, state.fuel - 0.5);  // 1노드당 -0.5%
}

function consumeFuelOnHint(state: RoundState): number {
  return Math.max(0, state.fuel - 10);   // 힌트당 -10%
}
```

### 도달 판정 (game/arrival.ts)
```typescript
// Haversine 공식으로 두 좌표 간 거리 계산 (미터)
function haversineDistance(a: LatLng, b: LatLng): number { /* ... */ }

function checkArrival(current: LatLng, stations: GasStation[]): GasStation | null {
  const ARRIVAL_RADIUS_M = 30;
  for (const s of stations) {
    if (haversineDistance(current, s.position) <= ARRIVAL_RADIUS_M) {
      return s;
    }
  }
  return null;
}
```

### 스폰 위치 필터링 (game/spawn.ts)
```typescript
// 1. 수도권+광역시 바운딩 박스에서 랜덤 좌표 생성
// 2. 카카오 Local API로 반경 500m 내 주유소 검색
// 3. 조건: 1개 이상 && 가장 가까운 곳이 100m 초과
// 4. 실패 시 재시도 (최대 10회)
// 5. 추가: 로드뷰 데이터 존재 여부 확인 (Roadview.getNearestPanoId)
async function generateSpawnPosition(): Promise<{
  position: LatLng;
  stations: GasStation[];
}> { /* ... */ }
```

### 점수 계산 (game/score.ts)
```typescript
function calculateRoundScore(round: RoundState): number {
  const fuelBonus = round.fuel * 10;
  const timeBonus = Math.max(0, 1000 - round.elapsedSeconds * 5);
  const noHintBonus = round.hintsUsed === 0 ? 500 : 0;
  return Math.round(fuelBonus + timeBonus + noHintBonus);
}
```

## A-6. 카카오 로드뷰 API 사용 시 주의

```javascript
// 로드뷰 객체 생성 (지도 컨테이너 없이도 가능)
const container = document.getElementById('roadview');
const roadview = new kakao.maps.Roadview(container);
const client = new kakao.maps.RoadviewClient();

// 좌표로부터 가장 가까운 파노라마 ID 가져오기
client.getNearestPanoId(new kakao.maps.LatLng(lat, lng), 50, (panoId) => {
  if (panoId) roadview.setPanoId(panoId, position);
});

// 이동 이벤트 감지
kakao.maps.event.addListener(roadview, 'position_changed', () => {
  const pos = roadview.getPosition();
  // pos.getLat(), pos.getLng()
});
```

**중요**:
- 로드뷰가 없는 좌표는 `panoId === null` 반환 → 스폰 시 검증 필수
- `viewpoint_changed`, `position_changed`, `init` 이벤트 활용
- 미니맵/주변지도 UI 노출 안 되도록 컨테이너 분리

## A-7. MVP 개발 순서 (권장)

1. **Day 1~2**: Vite + React + TS 보일러플레이트, 카카오 키 발급, 로드뷰 단순 표시
2. **Day 3~4**: 랜덤 스폰 + 주유소 POI 검색 + 필터링
3. **Day 5~7**: 연료 게이지, 타이머, 이동 카운트
4. **Day 8~10**: 도달 판정, 라운드 클리어/실패, 점수 계산
5. **Day 11~13**: HUD 디자인, 사운드, 결과 화면
6. **Day 14~16**: 데일리 챌린지 (날짜 시드 기반 동일 스폰)
7. **Day 17~20**: 로컬 랭킹 저장, 반응형 레이아웃
8. **Day 21~28**: 폴리싱, 버그 픽스, 친구 5명 플레이 테스트

## A-8. 구현 시 반드시 확인할 것

- [ ] 카카오 개발자 약관에서 **게임 용도 상업 이용** 가능 여부 확인 (최우선)
- [ ] 도메인 등록 (localhost 개발용 + 배포 도메인)
- [ ] REST 키는 빌드타임 환경변수로만 (소스에 하드코딩 금지)
- [ ] 로드뷰 SDK 로드 실패 처리 (네트워크 오류 대응)
- [ ] 모바일 터치 제스처 (드래그=회전, 탭=이동)
- [ ] 색약 모드 옵션 (HUD 컬러 토글)
- [ ] 라이선스: 카카오 로고/저작권 표시 의무 확인

## A-9. Claude Code에 전달할 첫 프롬프트 예시

```
이 기획서를 기준으로 MVP를 구현해줘.
1단계로 다음만 먼저 만들어줘:
- Vite + React + TypeScript 프로젝트 세팅
- 카카오 로드뷰가 풀스크린으로 표시되는 단일 페이지
- 좌표는 일단 강남역(37.4979, 127.0276) 하드코딩
- 환경변수 VITE_KAKAO_JS_KEY 로 키 로드
- A-3 파일 구조를 따라줘

완성되면 다음 단계로 랜덤 스폰을 추가할 거야.
```

---

# 📦 부록 B: 용어 사전

| 용어 | 의미 |
|---|---|
| **노드** | 로드뷰에서 한 번의 클릭으로 이동하는 단위 (보통 10~20m) |
| **POI** | Point of Interest, 카카오 지도에 등록된 장소 |
| **OL7** | 카카오 Local API의 주유소 카테고리 코드 |
| **panoId** | 카카오 로드뷰 파노라마의 고유 ID |
| **WGS84** | GPS 표준 좌표계 (위도/경도) |
| **시드** | 동일한 랜덤 결과를 재현하기 위한 입력값 (데일리 챌린지용) |
