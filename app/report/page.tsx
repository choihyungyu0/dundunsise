"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Info,
} from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";
import { SchoolSidebar } from "@/components/site/school-sidebar";
import { TrendChart, Donut, Spark } from "@/components/site/charts";

/**
 * 원가 분석 페이지 — 디자인 시안 p17 구현.
 * 좌측 학교 사이드바 + 우측 대시보드:
 * 스탯 카드 4 → 오늘의 식단 · 식재료별 원가 · 급등 품목 모니터링
 * → 1식 원가 추이 · 오늘의 분석 요약.
 * (프로토타입 — 수치는 시안 그대로 하드코딩)
 */

/* ── 데이터 상수 (시안 수치) ─────────────────────── */

/** 식단 카테고리 탭 */
const MENU_TABS = ["밥/주식", "국/찌개", "주찬", "부찬", "김치", "음료/우유"];

/** 오늘의 식단 (NEIS 연동) — 탭과 무관하게 전체 식단 노출(프로토타입) */
const TODAY_MENU = [
  { name: "차조밥", detail: "잡곡밥(차조 5%)" },
  { name: "쇠고기무국", detail: "쇠고기, 무, 대파, 마늘" },
  { name: "닭갈비", detail: "닭고기, 양배추, 양파, 대파, 고추장" },
  { name: "도토리묵무침", detail: "도토리묵, 오이, 양파, 양념장" },
  { name: "배추김치", detail: "배추" },
  { name: "우유", detail: "우유(200ml)" },
];

/** 식재료별 원가 (1인 기준) — cost: 원, sub: 보조 수치, share: 비중 % */
const COST_ROWS = [
  { name: "대파", cost: 63, sub: 8, share: 13.0 },
  { name: "양배추", cost: 54, sub: 3, share: 11.1 },
  { name: "무", cost: 51, sub: 3, share: 10.5 },
  { name: "닭고기", cost: 47, sub: 3, share: 9.6 },
  { name: "쇠고기", cost: 46, sub: 3, share: 9.4 },
  { name: "시금치", cost: 45, sub: 8, share: 9.2 },
  { name: "오이", cost: 38, sub: 4, share: 7.8 },
  { name: "양파", cost: 35, sub: 7, share: 7.2 },
  { name: "기타", cost: 108, sub: 3, share: 22.2 },
];
const MAX_SHARE = 13.0; // 바 길이 기준(최대 비중)

/** 급등 품목 모니터링 */
const SURGE_ITEMS = [
  { name: "대파", img: "/design/surge-daepa.png", price: "1,285원/kg", rate: "63%" },
  { name: "시금치", img: "/design/surge-sigeumchi.png", price: "2,687원/kg", rate: "49%" },
  { name: "감자", img: "/design/surge-gamja.png", price: "1,125원/kg", rate: "57%" },
];

/** 원가 구성 도넛 */
const COMPOSITION = [
  { label: "엽채류", value: 38.2, color: "#34844C" },
  { label: "근채류", value: 24.7, color: "#5FA97A" },
  { label: "과채류", value: 21.5, color: "#A8CDB2" },
  { label: "기타", value: 15.6, color: "#E1EEE4" },
];

/** 전월 대비 스파크라인 (최근 일별 원가) */
const SPARK_SERIES = [420, 432, 411, 447, 436, 462, 470, 455, 483, 487];

/** 최근 6개월 1식 원가 추이 */
const TREND_SERIES = [432, 398, 451, 412, 508, 487];
const TREND_LABELS = ["1월", "2월", "3월", "4월", "5월", "6월"];
const TREND_POINT_LABELS = ["432원", "398원", "451원", "412원", "508원", ""];

/** 오늘의 분석 요약 */
const SUMMARY = [
  <>오늘 1식 원가는 <b>487원</b>으로 전년 동월 대비 <b>13.0% 절감</b>되었습니다.</>,
  <>대파, 시금치, 감자 <b>3개 품목</b>이 전년 대비 크게 상승했습니다.</>,
  <>식재료 대체 시 1식당 약 <b>63원(13.0%)</b> 절감 여지가 있습니다.</>,
  <>대체 추천 메뉴에서 영양 · 용도 유사 식재료를 확인해보세요!</>,
];

/* ── 페이지 ──────────────────────────────────────── */

export default function ReportPage() {
  const [activeTab, setActiveTab] = useState(MENU_TABS[0]);

  return (
    <>
      <TopNav user="서울중학교 영양(교)사님" />

      <main id="main" className="pb-20 lg:pb-8">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-5 px-4 pt-5 sm:px-6 lg:flex-row lg:gap-6 lg:px-8 lg:pt-6">
          {/* ── 좌측: 돌아가기 + 사이드바 ─────────────── */}
          <div className="shrink-0">
            <Link
              href="/select"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-foreground/65 transition hover:text-brand"
            >
              <ArrowLeft className="size-4" aria-hidden />
              학교 검색으로 돌아가기
            </Link>
            <SchoolSidebar active="원가 분석" guide="든든시세 사용법을 확인해보세요." />
          </div>

          {/* ── 우측: 메인 대시보드 ───────────────────── */}
          <div className="flex min-w-0 flex-1 flex-col gap-5">
            {/* 1) 헤더 */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-[1.75rem] font-extrabold tracking-tight lg:text-3xl">
                  원가 분석
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  오늘 식단의 1인 원가와 전년 동월 대비 변동을 확인하세요.
                </p>
              </div>
              <button
                type="button"
                className="flex items-center gap-2.5 rounded-full border border-border bg-white px-4 py-2.5 text-sm shadow-sm transition hover:border-brand/40"
              >
                <CalendarDays className="size-4 text-foreground/70" aria-hidden />
                <span className="font-semibold">오늘 식단</span>
                <span aria-hidden className="h-4 w-px bg-border" />
                <span className="tnum font-medium">2026.06.12 (금)</span>
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </button>
            </div>

            {/* 2) 스탯 카드 4개 */}
            <section
              aria-label="오늘의 원가 요약"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {/* ① 오늘 1식 원가 */}
              <div className="card-soft relative p-5">
                <Image
                  src="/design/ic-won.png"
                  alt=""
                  width={56}
                  height={56}
                  className="absolute right-4 top-4 size-14 opacity-60"
                />
                <p className="text-sm font-semibold text-foreground/80">
                  오늘 1식 원가 (청과)
                </p>
                <p className="tnum mt-3 text-[2.4rem] font-extrabold leading-none">
                  487<span className="ml-0.5 text-lg font-bold">원</span>
                </p>
                <p className="mt-3 text-xs text-muted-foreground">전년 동월 대비</p>
                <span className="badge-down mt-1.5 inline-block rounded-full px-2.5 py-1 text-sm font-bold">
                  ↓ 13.0%
                </span>
              </div>

              {/* ② 전월 대비 */}
              <div className="card-soft flex flex-col p-5">
                <p className="text-sm font-semibold text-foreground/80">전월 대비</p>
                <p className="tnum mt-3 text-[1.7rem] font-extrabold leading-none text-brand">
                  ↓ 4.2<span className="text-base font-bold">%</span>
                </p>
                <Spark data={SPARK_SERIES} width={240} height={68} className="mt-auto w-full pt-3" />
              </div>

              {/* ③ 원가 구성 도넛 */}
              <div className="card-soft p-5">
                <p className="text-sm font-semibold text-foreground/80">원가 구성 (청과)</p>
                <div className="mt-3 flex items-center gap-4">
                  <Donut
                    segments={COMPOSITION.map((c) => ({ value: c.value, color: c.color }))}
                    className="size-[5.5rem] shrink-0"
                  />
                  <ul className="min-w-0 flex-1 space-y-1.5">
                    {COMPOSITION.map((c) => (
                      <li
                        key={c.label}
                        className="flex items-center justify-between gap-2 text-[0.8rem]"
                      >
                        <span className="flex items-center gap-1.5 font-medium text-foreground/80">
                          <span
                            aria-hidden
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: c.color }}
                          />
                          {c.label}
                        </span>
                        <span className="tnum font-semibold">{c.value}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* ④ 주의 필요 품목 (연핑크 카드) */}
              <div className="relative rounded-2xl border border-[#F5DEDD] bg-[#FEF8F7] p-5 shadow-[0_1px_2px_rgba(28,33,29,0.04),0_4px_16px_rgba(28,33,29,0.04)]">
                <Image
                  src="/design/ic-bell-pink.png"
                  alt=""
                  width={64}
                  height={64}
                  className="absolute right-5 top-1/2 w-16 -translate-y-1/2"
                />
                <p className="text-sm font-semibold text-foreground/80">주의 필요 품목</p>
                <p className="tnum mt-3 text-[2.4rem] font-extrabold leading-none text-surge">
                  3<span className="ml-0.5 text-lg font-bold">개</span>
                </p>
                <p className="mt-3 text-sm text-foreground/70">급등 품목 확인 필요</p>
              </div>
            </section>

            {/* 3) 중단 3열 — 식단 · 식재료별 원가 · 급등 모니터링 */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_1.1fr_0.9fr]">
              {/* A. 오늘의 식단 */}
              <div className="card-soft flex flex-col p-5 lg:p-6">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg font-bold">오늘의 식단</h2>
                  <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-semibold text-brand">
                    NEIS 연동
                  </span>
                </div>

                {/* 카테고리 탭 */}
                <div role="tablist" aria-label="식단 카테고리" className="mt-4 flex flex-wrap gap-2">
                  {MENU_TABS.map((tab) => {
                    const active = tab === activeTab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab)}
                        className={`rounded-lg border px-2.5 py-2 text-[13px] transition ${
                          active
                            ? "border-[#34844C] bg-[#34844C] font-bold text-white shadow-sm"
                            : "border-border bg-white font-medium text-foreground/75 hover:border-brand/40 hover:text-brand"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* 메뉴 목록 (프로토타입 — 전체 식단 고정 노출) */}
                <div className="mt-2 flex-1 divide-y divide-border">
                  {TODAY_MENU.map((m) => (
                    <div
                      key={m.name}
                      className="grid grid-cols-[6.5rem_1fr] items-baseline gap-3 py-[0.85rem] sm:grid-cols-[7.5rem_1fr]"
                    >
                      <p className="text-[0.95rem] font-bold">{m.name}</p>
                      <p className="text-[0.95rem] text-muted-foreground">{m.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl bg-muted px-4 py-3">
                  <Info className="size-4 shrink-0 text-brand" aria-hidden />
                  <p className="text-[0.8rem] text-muted-foreground">
                    식단은 NEIS 급식식단 공개 데이터를 기반으로 합니다.
                  </p>
                </div>
              </div>

              {/* B. 식재료별 원가 */}
              <div className="card-soft flex flex-col p-5 lg:p-6">
                <h2 className="text-lg font-bold">식재료별 원가 (1인 기준)</h2>

                {/* 컬럼 헤더 */}
                <div className="mt-4 grid grid-cols-[3.25rem_2.5rem_1.1rem_1fr_3.25rem] items-center gap-x-2 border-b border-border pb-2 text-xs text-muted-foreground">
                  <span />
                  <span className="col-span-2 text-center">원가(원)</span>
                  <span />
                  <span className="text-right">비중(%)</span>
                </div>

                {/* 품목 rows */}
                <div className="mt-2 space-y-[0.45rem]">
                  {COST_ROWS.map((row) => (
                    <div
                      key={row.name}
                      className="grid grid-cols-[3.25rem_2.5rem_1.1rem_1fr_3.25rem] items-center gap-x-2 py-0.5"
                    >
                      <span className="truncate text-[0.9rem] font-medium">{row.name}</span>
                      <span className="tnum text-right text-[0.95rem] font-bold">{row.cost}</span>
                      <span className="tnum text-right text-[0.7rem] text-muted-foreground">
                        {row.sub}
                      </span>
                      <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                        <span
                          className="block h-full rounded-full bg-[#34844C]"
                          style={{ width: `${Math.min((row.share / MAX_SHARE) * 100, 100)}%` }}
                        />
                      </span>
                      <span className="tnum text-right text-[0.9rem] font-medium">
                        {row.share.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>

                {/* 합계 */}
                <div className="mt-2 grid grid-cols-[3.25rem_2.5rem_1.1rem_1fr_3.25rem] items-center gap-x-2 border-t border-border pt-2.5">
                  <span className="text-[0.95rem] font-bold">합계</span>
                  <span className="tnum text-right text-[0.95rem] font-extrabold">487</span>
                  <span />
                  <span className="tnum col-span-2 rounded-lg bg-muted px-3 py-2 text-right text-[0.95rem] font-bold">
                    100%
                  </span>
                </div>

                <Link
                  href="/prices"
                  className="mt-4 flex items-center justify-center gap-1 rounded-xl border border-border bg-white py-2.5 text-sm font-semibold transition hover:border-brand/40 hover:text-brand"
                >
                  전체 식재료 원가표 보기
                  <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>

              {/* C. 급등 품목 모니터링 */}
              <div className="card-soft flex flex-col p-5 lg:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-lg font-bold">급등 품목 모니터링</h2>
                    <CircleHelp className="size-4 text-muted-foreground" aria-hidden />
                  </div>
                  <Link
                    href="/substitute#surge"
                    className="flex shrink-0 items-center gap-0.5 text-sm text-muted-foreground transition hover:text-brand"
                  >
                    더보기
                    <ChevronRight className="size-4" aria-hidden />
                  </Link>
                </div>

                <div className="mt-1 flex flex-1 flex-col divide-y divide-border">
                  {SURGE_ITEMS.map((item) => (
                    <div key={item.name} className="flex flex-1 items-center gap-3 py-4">
                      <Image
                        src={item.img}
                        alt={item.name}
                        width={56}
                        height={56}
                        className="size-14 shrink-0 rounded-xl object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-[0.95rem] font-bold">{item.name}</p>
                          <span className="badge-up shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold">
                            급등
                          </span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                          <span className="tnum text-sm text-foreground/85">{item.price}</span>
                          <span className="tnum text-[0.95rem] font-extrabold text-surge">
                            ↑ {item.rate}
                          </span>
                          <span className="text-xs text-muted-foreground">전년 동월 대비</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  href="/substitute#surge"
                  className="mt-2 flex items-center justify-center gap-1 rounded-xl border border-border bg-white py-2.5 text-sm font-semibold transition hover:border-brand/40 hover:text-brand"
                >
                  급등 품목 전체 보기
                  <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>
            </section>

            {/* 4) 하단 2열 — 원가 추이 · 분석 요약 */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1.6fr_1fr]">
              {/* A. 1식 원가 추이 */}
              <div className="card-soft p-5 lg:p-6">
                <h2 className="text-lg font-bold">1식 원가 추이 (최근 6개월)</h2>
                <p className="mt-1 text-xs text-muted-foreground">(원)</p>
                <TrendChart
                  data={TREND_SERIES}
                  labels={TREND_LABELS}
                  pointLabels={TREND_POINT_LABELS}
                  badge="487원"
                  fill={false}
                  yTicks={[0, 300, 600, 900]}
                  yMax={900}
                  height={230}
                  id="report-trend"
                  className="mt-1 w-full"
                />
                <p className="mt-2 text-right text-xs text-muted-foreground">
                  * 표준 식단 기준 / 청과(농산) 원가
                </p>
              </div>

              {/* B. 오늘의 분석 요약 */}
              <div className="card-soft flex flex-col p-5 lg:p-6">
                <h2 className="text-lg font-bold">오늘의 분석 요약</h2>
                <ul className="mt-4 flex-1 space-y-3.5">
                  {SUMMARY.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        aria-hidden
                        className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-brand"
                      >
                        <Check className="size-3 text-white" strokeWidth={3} />
                      </span>
                      <p className="text-sm leading-relaxed text-foreground/85 [&>b]:font-bold [&>b]:text-foreground">
                        {line}
                      </p>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/substitute"
                  className="mt-5 flex items-center justify-center gap-1.5 rounded-xl border border-brand/50 bg-white py-3 text-[0.95rem] font-bold text-brand transition hover:bg-tint"
                >
                  대체 식재료 추천 보기
                  <ChevronRight className="size-4" aria-hidden />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>

      <MobileTabbar />
    </>
  );
}
