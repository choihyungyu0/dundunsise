"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  Plus,
} from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";
import { SchoolSidebar } from "@/components/site/school-sidebar";

/**
 * 시세 추이 페이지 — 디자인 시안 p24 구현.
 * 좌: 학교 사이드바 / 우: 품목 헤더 카드 → 메인 차트(기간 탭·단위 토글)
 * + 기간 요약·월별 평균 가격(히트 테이블) → 관련 품목 비교 + 분석 인사이트.
 * 프로토타입 — 시안 수치를 상수로 하드코딩.
 */

const DEEP = "#34844C"; // 탭 활성·차트 라인·히트셀 진초록

/* ── 24개월 월별 데이터 (2024.07 ~ 2026.06, 원/kg) ───────── */
const FULL = [
  4892, 4321, 3765, 2871, 3002, 3132, 4216, 3987, 4301, 4782, 5612, 6431,
  13712, 8972, 6218, 4562, 4128, 3845, 5103, 4821, 5578, 6102, 6287, 6845,
];

/** "2024.07" ~ "2026.06" 월 키 */
const MONTH_KEYS = Array.from({ length: 24 }, (_, i) => {
  const y = 2024 + Math.floor((6 + i) / 12);
  const m = ((6 + i) % 12) + 1;
  return `${y}.${String(m).padStart(2, "0")}`;
});

/* ── 기간 탭 (표시할 데이터 포인트 수) ────────────────────── */
const PERIOD_TABS = [
  { label: "1개월", points: 2 },
  { label: "3개월", points: 4 },
  { label: "6개월", points: 7 },
  { label: "1년", points: 13 },
  { label: "2년", points: 24 },
] as const;

/* ── 월별 평균 가격 표 (1월~12월 × 연도) ─────────────────── */
const MONTHLY_2024 = [3412, 3201, 3056, 3211, 3876, 4215, 4892, 4321, 3765, 2871, 3002, 3132];
const MONTHLY_2025 = [4216, 3987, 4301, 4782, 5612, 6431, 13712, 8972, 6218, 4562, 4128, 3845];
const MONTHLY_2026: (number | null)[] = [5103, 4821, 5578, 6102, 6287, 6845, null, null, null, null, null, null];
const HEAT_MIN = 2871;
const HEAT_MAX = 13712;

/* ── 기간 요약 ────────────────────────────────────────────── */
const SUMMARY = [
  { label: "평균가", value: "5,021원/kg" },
  { label: "최고가", value: "13,712원/kg (2025.07)" },
  { label: "최저가", value: "2,871원/kg (2024.10)" },
  { label: "변동폭", value: "10,841원/kg" },
  { label: "표준편차", value: "2,853원/kg" },
];

/* ── 관련 품목 비교 칩 ────────────────────────────────────── */
const RELATED = [
  { name: "시금치", price: "2,687원/kg", img: "/design/rel-sigeumchi.png", active: true },
  { name: "미나리", price: "2,867원/kg", img: "/design/rel-minari.png" },
  { name: "부추", price: "3,124원/kg", img: "/design/sub2-b.png" },
  { name: "열무", price: "2,431원/kg", img: "/design/sub-b.png" },
  { name: "케일", price: "3,892원/kg", img: "/design/rel-kale.png" },
];

const fmt = (n: number) => Math.round(n).toLocaleString("ko-KR");

/** 결정론적 의사난수 (0~1) — 밴드 폭 랜덤 느낌 재현 */
function rnd(i: number, salt: number) {
  const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** 폭염 스파이크는 밴드 계산에서 완만하게(시안: 밴드가 피크를 따라가지 않음) */
const BAND_CLAMP = 6500;

/** y축 눈금 — 최대값에 맞는 5분할 스텝 선택 */
function chooseTicks(maxV: number) {
  const steps = [100, 200, 300, 500, 1000, 1500, 2000, 3000, 5000, 8000];
  const step = steps.find((s) => maxV <= s * 5) ?? 10000;
  return [0, 1, 2, 3, 4, 5].map((k) => k * step);
}

/** 완만한 곡선(Catmull-Rom → Bezier 근사) — 밴드 윤곽용 */
function smoothD(pts: [number, number][]) {
  if (pts.length < 3)
    return pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

/* ══ 메인 24개월 차트 (SVG 직접 구현) ═══════════════════════ */
function PriceTrendChart({
  startIdx,
  unitDiv,
  unitLabel,
}: {
  /** FULL 배열에서 표시 시작 인덱스 */
  startIdx: number;
  /** 1(원/kg) 또는 10(원/100g) */
  unitDiv: number;
  unitLabel: string;
}) {
  const W = 780;
  const H = 380;
  const padL = 56;
  const padR = 22;
  const padT = 52;
  const padB = 36;

  const idxs = Array.from({ length: FULL.length - startIdx }, (_, k) => startIdx + k);
  const n = idxs.length;

  const vals = idxs.map((g) => FULL[g] / unitDiv);
  /** 전년 동월 평균 — 12개월 시프트, 초반 12개월은 라인×0.9 */
  const avg = idxs.map((g) => (g >= 12 ? FULL[g - 12] : FULL[g] * 0.9) / unitDiv);
  /** 최저-최고 범위 밴드 — 라인 ±25~45% (결정론적) */
  const bandHi = idxs.map((g) => (Math.min(FULL[g], BAND_CLAMP) * (1.25 + rnd(g, 1) * 0.2)) / unitDiv);
  const bandLo = idxs.map((g) => (Math.min(FULL[g], BAND_CLAMP) * (0.75 - rnd(g, 2) * 0.2)) / unitDiv);

  const ticks = chooseTicks(Math.max(...vals, ...bandHi));
  const yMax = ticks[ticks.length - 1];

  const x = (k: number) => (n === 1 ? W / 2 : padL + (k * (W - padL - padR)) / (n - 1));
  const y = (v: number) => padT + (1 - v / yMax) * (H - padT - padB);

  const linePts: [number, number][] = vals.map((v, k) => [x(k), y(v)]);
  const lineD = linePts.map(([px, py], k) => `${k === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const avgD = avg.map((v, k) => `${k === 0 ? "M" : "L"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  const hiPts: [number, number][] = bandHi.map((v, k) => [x(k), y(v)]);
  const loPts: [number, number][] = bandLo.map((v, k) => [x(k), y(v)]);
  const bandD = `${smoothD(hiPts)} ${smoothD([...loPts].reverse()).replace(/^M/, "L")} Z`;

  /* 피크(구간 내 최대값) 말풍선 */
  const peakK = vals.indexOf(Math.max(...vals));
  const peakG = idxs[peakK];
  const peakX = x(peakK);
  const peakY = y(vals[peakK]);
  const badgeLine1 = MONTH_KEYS[peakG];
  const badgeLine2 = `${fmt(vals[peakK])}원/${unitLabel}`;
  const badgeW = Math.max(badgeLine1.length, badgeLine2.length * 1.15) * 8.2 + 26;
  const badgeX = Math.min(Math.max(peakX + 14, padL), W - padR - badgeW);
  const badgeY = Math.max(peakY - 62, 6);
  /* 말풍선 꼬리 밑변 — 말풍선이 우측에서 클램프되면 밑변도 rect 안쪽으로 */
  const tailBase = Math.min(peakX + 5, badgeX + badgeW - 28);

  /* x축 라벨 — 포인트가 많으면 2칸 간격(시안: 홀수 달 표기) */
  const labelEvery = n > 8 ? 2 : 1;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full"
      role="img"
      aria-label={`시금치 시세 추이 차트, 최근 값 ${fmt(vals[n - 1])}원/${unitLabel}`}
    >
      {/* y 그리드 + 라벨 */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR + 8} y1={y(t)} y2={y(t)} stroke="#e6ebe6" strokeWidth="1" />
          <text x={padL - 10} y={y(t) + 4} textAnchor="end" fontSize="11.5" fill="#8a938c" className="tnum">
            {fmt(t)}
          </text>
        </g>
      ))}

      {/* 최저-최고 범위 밴드 */}
      <path d={bandD} fill="rgba(93,138,102,0.14)" />

      {/* 전년 동월 평균 (dashed) */}
      <path d={avgD} fill="none" stroke="#b6bfb7" strokeWidth="1.6" strokeDasharray="5 4" />

      {/* 피크 세로 점선 */}
      <line x1={peakX} x2={peakX} y1={peakY + 6} y2={y(0)} stroke="#cbd5cd" strokeWidth="1" strokeDasharray="3 3" />

      {/* 메인 라인 + 도트 */}
      <path d={lineD} fill="none" stroke={DEEP} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {linePts.map(([px, py], k) => (
        <circle
          key={k}
          cx={px}
          cy={py}
          r={k === peakK ? 5.5 : 4}
          fill={DEEP}
          stroke="#fff"
          strokeWidth="1.5"
        />
      ))}

      {/* 피크 말풍선 */}
      <g>
        <path
          d={`M${tailBase},${badgeY + 46} L${tailBase + 12},${badgeY + 46} L${peakX + 2},${peakY - 7} Z`}
          fill={DEEP}
        />
        <rect x={badgeX} y={badgeY} width={badgeW} height={48} rx="9" fill={DEEP} />
        <text x={badgeX + 13} y={badgeY + 19} fontSize="11.5" fill="#ffffff" opacity="0.85">
          {badgeLine1}
        </text>
        <text x={badgeX + 13} y={badgeY + 38} fontSize="13.5" fontWeight="700" fill="#ffffff" className="tnum">
          {badgeLine2}
        </text>
      </g>

      {/* x 라벨 */}
      {idxs.map((g, k) =>
        k % labelEvery === 0 ? (
          <text key={g} x={x(k)} y={H - 10} textAnchor="middle" fontSize="11.5" fill="#8a938c" className="tnum">
            {MONTH_KEYS[g]}
          </text>
        ) : null
      )}
    </svg>
  );
}

/* ══ 레인지 슬라이더 모형 (장식용) ══════════════════════════ */
function RangeSliderMock() {
  const W = 720;
  const H = 40;
  const pad = 5;
  const max = Math.max(...FULL);
  const min = Math.min(...FULL);
  const x = (i: number) => pad + (i * (W - pad * 2)) / (FULL.length - 1);
  const y = (v: number) => pad + (1 - (v - min) / (max - min)) * (H - pad * 2);
  const d = FULL.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const selL = 0.43; // 좌측 핸들 위치(시안 근사)
  const selR = 0.87;

  return (
    <div className="relative mt-4 h-10 rounded-lg border border-border/70 bg-[#f1f4f1]">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden>
        <defs>
          <clipPath id="range-sel">
            <rect x={W * selL} y="0" width={W * (selR - selL)} height={H} />
          </clipPath>
        </defs>
        <path d={d} fill="none" stroke="#b9c4ba" strokeWidth="1.4" />
        <path d={d} fill="none" stroke={DEEP} strokeWidth="1.8" clipPath="url(#range-sel)" />
      </svg>
      {[selL, selR].map((p) => (
        <span
          key={p}
          aria-hidden
          className="absolute top-1/2 flex h-6 w-[11px] -translate-y-1/2 items-center justify-center rounded-[4px] border border-[#c4cdc5] bg-white shadow-sm"
          style={{ left: `calc(${p * 100}% - 5px)` }}
        >
          <span className="h-3 w-[2px] rounded bg-[#c9d2ca]" />
        </span>
      ))}
    </div>
  );
}

/* ══ 월별 평균 가격 히트 테이블 ═════════════════════════════ */
function heatCell(v: number | null): { bg?: string; white: boolean } {
  if (v === null) return { white: false };
  const t = (v - HEAT_MIN) / (HEAT_MAX - HEAT_MIN);
  const a = Math.max(0.05, 0.05 + 0.95 * t);
  return { bg: `rgba(52, 132, 76, ${a.toFixed(3)})`, white: t > 0.7 };
}

function MonthlyHeatTable() {
  const years: { label: string; data: (number | null)[] }[] = [
    { label: "2024년", data: MONTHLY_2024 },
    { label: "2025년", data: MONTHLY_2025 },
    { label: "2026년", data: MONTHLY_2026 },
  ];
  return (
    <div className="card-soft p-5">
      <h3 className="text-[1.05rem] font-bold">월별 평균 가격</h3>
      <table className="mt-2 w-full border-separate border-spacing-[3px]">
        <thead>
          <tr>
            <th className="pr-1 text-left text-[11px] font-medium text-muted-foreground">
              (단위: 원/kg)
            </th>
            {years.map((yr) => (
              <th key={yr.label} className="pb-1 text-center text-[0.82rem] font-bold">
                {yr.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 12 }, (_, m) => (
            <tr key={m}>
              <td className="pr-1.5 text-right text-[0.82rem] font-medium text-foreground/70">
                {m + 1}월
              </td>
              {years.map((yr) => {
                const v = yr.data[m];
                const { bg, white } = heatCell(v);
                return (
                  <td
                    key={yr.label}
                    className={`tnum rounded-[4px] py-[5.5px] text-center text-[0.82rem] ${
                      white ? "font-bold text-white" : v === null ? "text-muted-foreground" : "font-medium"
                    }`}
                    style={{ backgroundColor: bg ?? "#f4f7f4" }}
                  >
                    {v === null ? "-" : fmt(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {/* 낮음 → 높음 범례 */}
      <div className="mt-3 flex items-center gap-2 text-xs text-foreground/70">
        <span>낮음</span>
        <span
          aria-hidden
          className="h-2 flex-1 rounded-full"
          style={{ background: `linear-gradient(to right, #f0f5f0, ${DEEP})` }}
        />
        <span>높음</span>
      </div>
    </div>
  );
}

/* ══ 페이지 ═════════════════════════════════════════════════ */
export default function PricesPage() {
  const [period, setPeriod] = useState<(typeof PERIOD_TABS)[number]["label"]>("2년");
  const [unit, setUnit] = useState<"원/kg" | "원/100g">("원/kg");
  const relatedRef = useRef<HTMLDivElement>(null); // 관련 품목 가로 스크롤

  const points = PERIOD_TABS.find((t) => t.label === period)?.points ?? 24;
  const startIdx = FULL.length - points;
  const unitDiv = unit === "원/kg" ? 1 : 10;
  const unitLabel = unit === "원/kg" ? "kg" : "100g";

  const filterPills = useMemo(
    () => [
      { label: "청과" },
      { label: "1개 품목 선택" },
      { label: "2024.07 ~ 2026.06", calendar: true },
    ],
    []
  );

  return (
    <>
      <TopNav user="서울중학교 영양(교)사님" />
      <main id="main" className="mx-auto max-w-[90rem] px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* ── 좌측 사이드바 ─────────────────────────────── */}
          <SchoolSidebar
            active="시세 추이"
            changeButton
            guide="시세 추이 활용 방법을 확인해보세요."
          />

          {/* ── 우측 메인 ─────────────────────────────────── */}
          <div className="min-w-0 flex-1">
            {/* 헤더 + 필터 pill */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h1 className="text-[1.7rem] font-extrabold tracking-tight lg:text-3xl">
                  시세 추이
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  식재료의 기간별 시세 변동을 확인하고 비교해보세요.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {filterPills.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium shadow-sm transition hover:border-brand/40"
                  >
                    {p.calendar && (
                      <Calendar className="size-4 text-foreground/60" aria-hidden />
                    )}
                    <span className={p.calendar ? "tnum" : "pr-4"}>{p.label}</span>
                    <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                  </button>
                ))}
              </div>
            </div>

            {/* ── 좌: 품목 헤더 + 차트 · 우: 기간 요약 레일 (시안 상단 정렬) ── */}
            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_18rem]">
              <div className="flex min-w-0 flex-col gap-5">
              {/* ── 품목 헤더 카드 ───────────────────────────── */}
              <section className="card-soft flex flex-col gap-5 p-5 xl:flex-row xl:items-center xl:gap-0 xl:py-6">
              <div className="flex items-center gap-3.5 xl:w-[13.5rem] xl:shrink-0 xl:pl-1 xl:pr-4">
                <Image
                  src="/design/spinach-big.png"
                  alt="시금치"
                  width={88}
                  height={88}
                  className="size-[88px] shrink-0 rounded-xl object-contain"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold">시금치</h2>
                    <span className="rounded-full bg-tint-strong px-2.5 py-0.5 text-xs font-semibold text-brand">
                      청과
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">표준품 · 국내산</p>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-x-4 gap-y-5 border-t border-border pt-5 2xl:grid-cols-4 2xl:gap-0 2xl:divide-x 2xl:divide-border 2xl:border-t-0 2xl:border-l 2xl:pt-0">
                <div className="2xl:px-5">
                  <p className="text-sm text-muted-foreground">현재가 (2026.06.12)</p>
                  <p className="tnum mt-2 whitespace-nowrap text-[1.4rem] font-extrabold leading-none xl:text-[1.55rem]">
                    2,687<span className="ml-1 text-base font-semibold">원/kg</span>
                  </p>
                </div>
                <div className="2xl:px-5">
                  <p className="text-sm text-muted-foreground">전년 동월 대비</p>
                  <p className="tnum mt-2 whitespace-nowrap text-[1.4rem] font-extrabold leading-none xl:text-[1.55rem] text-surge">
                    <span className="mr-1 text-[1.35rem]">↑</span>49
                    <span className="text-base font-bold">%</span>
                  </p>
                </div>
                <div className="2xl:px-5">
                  <p className="text-sm text-muted-foreground">최고가 (2025.07)</p>
                  <p className="tnum mt-2 whitespace-nowrap text-[1.4rem] font-extrabold leading-none xl:text-[1.55rem]">
                    13,712<span className="ml-1 text-base font-semibold">원/kg</span>
                  </p>
                </div>
                <div className="2xl:px-5">
                  <p className="text-sm text-muted-foreground">최저가 (2024.10)</p>
                  <p className="tnum mt-2 whitespace-nowrap text-[1.4rem] font-extrabold leading-none xl:text-[1.55rem]">
                    2,871<span className="ml-1 text-base font-semibold">원/kg</span>
                  </p>
                </div>
              </div>
            </section>

              {/* 메인 차트 카드 */}
              <section className="card-soft min-w-0 p-5 lg:p-6">
                {/* 상단 컨트롤 */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {PERIOD_TABS.map((t) => {
                    const active = t.label === period;
                    return (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => setPeriod(t.label)}
                        aria-pressed={active}
                        className={`rounded-lg border px-4 py-2 text-sm transition ${
                          active
                            ? "border-[#34844C] bg-[#34844C] font-bold text-white"
                            : "border-border bg-white font-medium text-foreground/75 hover:border-brand/40"
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground/75 transition hover:border-brand/40"
                  >
                    비교하기 <Plus className="size-4" aria-hidden />
                  </button>

                  <div className="ml-auto flex items-center gap-2.5">
                    {/* 단위 토글 */}
                    <div
                      role="group"
                      aria-label="가격 단위"
                      className="flex items-center rounded-full border border-border bg-white p-1"
                    >
                      {(["원/kg", "원/100g"] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setUnit(u)}
                          aria-pressed={unit === u}
                          className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                            unit === u
                              ? "bg-[#34844C] font-bold text-white"
                              : "font-medium text-foreground/70 hover:text-brand"
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground/80 transition hover:border-brand/40"
                    >
                      <Download className="size-4" aria-hidden /> 다운로드
                    </button>
                  </div>
                </div>

                {/* 범례 */}
                <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2 text-[0.85rem] text-foreground/70">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-[2.5px] w-5 rounded-full bg-[#34844C]" />
                    시금치 ({unit})
                  </span>
                  <span className="flex items-center gap-2">
                    <svg width="22" height="4" aria-hidden>
                      <line x1="0" y1="2" x2="22" y2="2" stroke="#b6bfb7" strokeWidth="2" strokeDasharray="4 3" />
                    </svg>
                    전년 동월 평균 ({unit})
                  </span>
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="size-3.5 rounded-[4px] bg-[#dfeadf]" />
                    최저-최고 범위
                  </span>
                </div>

                {/* 차트 */}
                <PriceTrendChart startIdx={startIdx} unitDiv={unitDiv} unitLabel={unitLabel} />

                {/* 레인지 슬라이더 모형 */}
                <RangeSliderMock />

                {/* 각주 */}
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  <span>* 공사 경매결과 데이터 기준 (청과 6법인)</span>
                  <span>* 표본: 월 9개 거래일</span>
                </div>
              </section>
              </div>

              {/* 우측 컬럼 */}
              <div className="flex min-w-0 flex-col gap-5">
                {/* 기간 요약 */}
                <div className="card-soft p-5">
                  <h3 className="text-[1.05rem] font-bold">기간 요약 (2024.07 ~ 2026.06)</h3>
                  <dl className="mt-4 space-y-3.5">
                    {SUMMARY.map((row) => (
                      <div key={row.label} className="flex items-baseline justify-between gap-3">
                        <dt className="shrink-0 text-sm text-muted-foreground">{row.label}</dt>
                        <dd className="tnum text-right text-sm font-bold">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* 월별 평균 가격 */}
                <MonthlyHeatTable />
              </div>
            </div>

            {/* ── 하단 2열: 관련 품목 비교 + 분석 인사이트 ── */}
            <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
              {/* 관련 품목 비교 */}
              <section className="card-soft min-w-0 p-5 lg:p-6">
                <h3 className="text-[1.05rem] font-bold">관련 품목 비교</h3>
                <div className="mt-4 flex items-center gap-3">
                  <div ref={relatedRef} className="scroll-thin flex flex-1 gap-2 overflow-x-auto pb-1">
                    {RELATED.map((r) => (
                      <button
                        key={r.name}
                        type="button"
                        aria-pressed={r.active}
                        className={`flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-2.5 transition xl:gap-2.5 xl:px-3 ${
                          r.active
                            ? "border-[#34844C]/70 bg-tint ring-1 ring-[#34844C]/25"
                            : "border-border bg-white hover:border-brand/40"
                        }`}
                      >
                        <Image
                          src={r.img}
                          alt=""
                          width={40}
                          height={40}
                          className="size-8 shrink-0 object-contain xl:size-9"
                        />
                        <span className="text-left">
                          <span className="block whitespace-nowrap text-[13px] font-bold">{r.name}</span>
                          <span className="tnum block whitespace-nowrap text-[11px] text-muted-foreground">
                            {r.price}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="다음 품목 보기"
                    onClick={() => relatedRef.current?.scrollBy({ left: 160, behavior: "smooth" })}
                    className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-foreground/60 shadow-sm transition hover:text-brand sm:flex"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </div>
              </section>

              {/* 분석 인사이트 */}
              <section className="card-soft p-5 lg:p-6">
                <div className="flex items-center gap-3">
                  <Image
                    src="/design/bulb.png"
                    alt=""
                    width={44}
                    height={44}
                    className="size-11 shrink-0 object-contain"
                  />
                  <h3 className="text-[1.05rem] font-bold">분석 인사이트</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground/80">
                  2025년 7월 폭염기 시금치 가격이 평시 대비 약 4배 상승했습니다.
                  <br className="hidden xl:block" />
                  6~9월 구간에서 대체 식재료 활용 시 원가 절감 효과가 큽니다.
                </p>
                <Link
                  href="/substitute"
                  className="mt-4 inline-flex items-center gap-1.5 text-[0.95rem] font-bold text-brand hover:underline"
                >
                  대체 식재료 추천 바로가기 <ArrowRight className="size-4" aria-hidden />
                </Link>
              </section>
            </div>
          </div>
        </div>
      </main>
      <MobileTabbar />
    </>
  );
}
