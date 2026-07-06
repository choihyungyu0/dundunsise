/**
 * 식단 원가 리포트 — 프로토타입 시드 데이터.
 *
 * 백테스트 설계서(docs/백테스트_설계서.md)의 산출 구조를 그대로 따른다:
 *  - 분석 범위는 농산(청과)으로 한정. 축·수산·가공·양념장류는 스코프 외로 별도 표기.
 *  - 1식 농산원가 = Σ 제공량(kg) × 주간단가 ÷ (1 − 폐기율)
 *  - 주간단가는 품목·품종별 거래량 가중평균 경락가(특 등급 우선) 기준.
 *
 * ⚠️ 지금 값은 데모용 목업이다. 실제 백테스트 산출 테이블(품목 주간단가·메뉴 매핑)로
 *    이 파일만 교체하면 화면은 그대로 동작한다 — "분석과 제작이 한 파이프라인".
 */

export const meal = {
  school: "서울 ○○중학교",
  week: "2026년 6월 4주차",
  date: "2026-06-22 ~ 06-26",
  // 표준 식단 1식 구성(밥·국·주찬·부찬·김치)
  menu: [
    { role: "밥", name: "기장밥" },
    { role: "국", name: "배추된장국" },
    { role: "주찬", name: "감자돈육조림" },
    { role: "부찬", name: "애호박볶음" },
    { role: "김치", name: "배추김치" },
  ],
};

/** NEIS 급식식단 연동 데모용 학교 목록(목업). 실제로는 NEIS 학교검색 API로 대체. */
export type School = {
  id: string;
  name: string;
  district: "강남" | "강북";
  level: "초" | "중" | "고";
  neis: string; // NEIS 표준학교코드(목업)
};

export const schools: School[] = [
  { id: "gn-e", name: "서울대곡초등학교", district: "강남", level: "초", neis: "B10-7010001" },
  { id: "gn-m", name: "서울대치중학교", district: "강남", level: "중", neis: "B10-7010045" },
  { id: "gn-h", name: "서울양재고등학교", district: "강남", level: "고", neis: "B10-7010112" },
  { id: "gb-e", name: "서울수유초등학교", district: "강북", level: "초", neis: "B10-7020008" },
  { id: "gb-m", name: "서울미아중학교", district: "강북", level: "중", neis: "B10-7020039" },
  { id: "gb-h", name: "서울번동고등학교", district: "강북", level: "고", neis: "B10-7020087" },
];

/** 최근 급식 주차(목업). 실제로는 NEIS 급식식단정보 API 기간 조회. */
export const weeks = [
  "2026년 7월 1주차",
  "2026년 6월 4주차",
  "2026년 6월 3주차",
  "2026년 6월 2주차",
];

export type Ingredient = {
  name: string; // 식재료
  item: string; // 가락 품목(·품종)
  usedIn: string; // 사용 메뉴
  grams: number; // 1인 제공량(g)
  waste: number; // 폐기율(국가표준식품성분표)
  price: number; // 이번 주 주간단가(원/kg)
  prevWeek: number; // 전주 주간단가
  lastYear: number; // 전년 동월 평균단가
  locked?: boolean; // 핵심재료 잠금(대체 불가)
};

/** 농산(청과) 식재료만 — 축·수산·가공은 스코프 외로 별도 집계 */
export const ingredients: Ingredient[] = [
  { name: "배추", item: "배추 · 특", usedIn: "배추김치·배추된장국", grams: 72, waste: 0.08, price: 1850, prevWeek: 1380, lastYear: 1200, locked: true },
  { name: "감자", item: "감자 · 수미", usedIn: "감자돈육조림", grams: 90, waste: 0.07, price: 2100, prevWeek: 2050, lastYear: 1700, locked: true },
  { name: "애호박", item: "호박 · 애호박", usedIn: "애호박볶음", grams: 45, waste: 0.04, price: 2600, prevWeek: 2380, lastYear: 1950 },
  { name: "양파", item: "양파 · 특", usedIn: "감자돈육조림", grams: 40, waste: 0.06, price: 1300, prevWeek: 1280, lastYear: 1150 },
  { name: "대파", item: "대파 · 특", usedIn: "배추된장국·조림", grams: 12, waste: 0.05, price: 4200, prevWeek: 3050, lastYear: 2800 },
  { name: "무", item: "무 · 특", usedIn: "배추김치", grams: 25, waste: 0.1, price: 1100, prevWeek: 1050, lastYear: 980 },
  { name: "고춧가루", item: "건고추(분말)", usedIn: "배추김치", grams: 6, waste: 0, price: 12000, prevWeek: 11800, lastYear: 10500 },
];

/** 스코프 외(참고 표기용) — 가락 청과 경매 데이터 밖 */
export const outOfScope = ["돼지고기(축산)", "된장·간장(가공)", "쌀·기장(양곡)"];

/** 최근 12주 농산 1식 원가 추이(원) — 히어로 스파크라인 & ■1 산출용 */
export const weeklyCostSeries = [
  548, 552, 560, 555, 571, 596, 588, 612, 604, 631, 648, 663,
];

// ── 파생 계산 ────────────────────────────────────────────────
export function contribution(ing: Ingredient) {
  return (ing.grams / 1000 / (1 - ing.waste)) * ing.price;
}
export function contributionAt(ing: Ingredient, price: number) {
  return (ing.grams / 1000 / (1 - ing.waste)) * price;
}

export function mealCost() {
  return ingredients.reduce((s, i) => s + contribution(i), 0);
}
export function mealCostPrevWeek() {
  return ingredients.reduce((s, i) => s + contributionAt(i, i.prevWeek), 0);
}
export function mealCostLastYear() {
  return ingredients.reduce((s, i) => s + contributionAt(i, i.lastYear), 0);
}

/** ■1 — 기간 중 최대 변동률: (최고주 − 최저주) / 최저주 */
export function maxSwingPct() {
  const min = Math.min(...weeklyCostSeries);
  const max = Math.max(...weeklyCostSeries);
  return ((max - min) / min) * 100;
}

/** 급등 트리거: 전년 동월 대비 +30% 이상(설계서 §6) */
export function isSurge(ing: Ingredient) {
  return (ing.price - ing.lastYear) / ing.lastYear >= 0.3;
}

/**
 * 대체 시나리오(■2·■3) — 급등·비잠금 품목을 같은 식품군·용도의 최저가 후보로 교체.
 * 잠금 재료(배추·감자)는 제외. 급등한 비잠금 품목을 복수로 대체한다.
 */
export type Substitution = {
  from: string; // 대체 대상(급등 식재료)
  to: string; // 대체 후보
  group: string; // 식품군
  reason: string;
  toPrice: number; // 후보 kg당 단가
};

export const substitutions: Substitution[] = [
  {
    from: "대파",
    to: "쪽파",
    group: "엽채류",
    reason: "국거리·고명 용도 동일 · 이번 주 kg당 최저가",
    toPrice: 2350,
  },
  {
    from: "애호박",
    to: "주키니(돼지호박)",
    group: "과채류",
    reason: "볶음 용도 동일 · 호박류 · 상대적 저가",
    toPrice: 1900,
  },
];

/** 대체 대상 식재료 + 현재단가 조회 */
export function subTarget(sub: Substitution) {
  return ingredients.find((i) => i.name === sub.from)!;
}

/** 개별 대체 절감액(원/1식) */
export function subSaving(sub: Substitution) {
  const ing = subTarget(sub);
  return contributionAt(ing, ing.price) - contributionAt(ing, sub.toPrice);
}

/** 총 절감 여지(원/1식) = 모든 대체의 합 */
export function substitutionSaving() {
  return substitutions.reduce((s, sub) => s + subSaving(sub), 0);
}

// ── 24개월 시세 추이 (시세 조회 화면) ──────────────────────
/** 2024.07 ~ 2026.06, 24개월 라벨 */
export const months = Array.from({ length: 24 }, (_, i) => {
  const m = ((6 + i) % 12) + 1; // 7월 시작
  const y = 24 + Math.floor((6 + i) / 12);
  return `${y}.${String(m).padStart(2, "0")}`;
});

/** 2025년 여름(폭염) 구간 인덱스 — 2025.07~08 = i 12,13 */
export const heatwaveIdx = [12, 13];

/**
 * 품목별 24개월 월별 대표단가(원/kg) — 결정론적 생성(목업).
 * 전년동월단가→현재단가 추세 + 계절 진폭 + 2025 폭염 급등을 합성.
 * Math.random 미사용(서버·클라 하이드레이션 일치). 실측 시 이 함수만 교체.
 */
export function priceSeries(ing: Ingredient): number[] {
  const start = ing.lastYear * 0.92;
  const end = ing.price;
  const vol = Math.min(0.5, Math.abs(end - start) / start); // 품목 변동성
  return months.map((_, i) => {
    const t = i / 23;
    const trend = start + (end - start) * t;
    const season = Math.sin((i / 12) * 2 * Math.PI + ing.name.length) * trend * 0.05;
    const heat = heatwaveIdx.includes(i) ? trend * vol * 0.9 : 0;
    return Math.round((trend + season + heat) / 10) * 10;
  });
}

export function seriesStats(data: number[]) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  return { min, max, minIdx: data.indexOf(min), maxIdx: data.indexOf(max) };
}

// ── 관리자 모니터링 (센터·공사) ─────────────────────────────
/** 제안서 근거 수치 — 서울친환경유통센터 소관 규모 */
export const CENTER = {
  facilities: 3130, // 급식시설 수
  schools: 1095, // 이용 학교 수(서울 급식학교의 81%)
  dailyTons: 134, // 일 공급량(톤)
};

/** 표준 바스켓 내 품목 취급 비중(제공량 기준) */
export function basketShare(ing: Ingredient) {
  const total = ingredients.reduce((s, i) => s + i.grams, 0);
  return ing.grams / total;
}

/**
 * 원가압력지수 = 취급 비중 × 전년동월 상승률(%).
 * "많이 쓰는데 많이 오른" 품목 = 센터가 가장 주목할 곳. 값이 클수록 압력↑.
 */
export function pressureIndex(ing: Ingredient) {
  return basketShare(ing) * pct(ing.price, ing.lastYear);
}

/** 학교급·지역별 농산 1식 원가(목업) — 분포 시각화용 */
export function schoolMealCost(level: School["level"], district: School["district"]) {
  const base = mealCost();
  const lv = level === "초" ? 0.9 : level === "중" ? 1.0 : 1.12;
  const dt = district === "강남" ? 1.03 : 0.98;
  return base * lv * dt;
}

export function pct(a: number, b: number) {
  return ((a - b) / b) * 100;
}
export const won = (n: number) =>
  "₩" + Math.round(n).toLocaleString("ko-KR");
