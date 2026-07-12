"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BellRing,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Info,
  Sprout,
} from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";
import { SchoolSidebar } from "@/components/site/school-sidebar";

/**
 * 대체 식재료 추천 — 디자인 시안 p31 구현.
 * 급등 감지 배너 → 품목 탭(대파·시금치·감자) → 추천 카드 3장
 * → 우측 현재 선택 품목·대체 시나리오 비교 패널 → 중요 안내 밴드.
 */

const DATE = "2026.06.12";

/** 추천 대체 식재료 1건 */
type SubItem = {
  name: string;
  img: string;
  use: string; // "볶음, 국, 무침"
  sim: number; // 영양 유사도 %
  price: string; // 현재가 표시 문자열
  delta: string; // 급등 품목 대비 가격 (예: "-72.5%")
  deltaDown: boolean; // 더 저렴하면 true(그린), 비싸면 false(레드)
  saving: number; // 1식당 절감 효과(원). 음수 = 증가
  top?: boolean; // 추천 1순위 배지
};

/** 급등 품목(탭) 1건 */
type SurgeItem = {
  name: string;
  tile: string; // 배너 미니카드 사진
  photo: string; // 우측 패널 사진
  surge: string; // "63%"
  price: string; // 현재가 "1,285"
  perMeal: string; // 1식당 원가 "63"
  usage: string; // 사용량 g "50"
  moreCount: number; // 더 보기 개수
  subs: SubItem[];
  scenario: {
    subName: string; // 비교 대상(1순위) 이름
    curCost: string; // 현재 식재료 가격 "63원"
    subCost: string; // 대체 식재료 가격 "14원"
    diff: string; // 원가 차이 "-49원"
    rate: string; // 원가 절감률 "-77.8%"
    sim: string; // 영양 유사도 "92%"
    effect: string; // 절감액 "49"
    effectPct: string; // 절감률 "77.8%"
  };
};

/* ── 시안 수치 하드코딩(프로토타입) — 대파는 시안 그대로, 시금치·감자는 동일 구조 플레이스홀더 ── */
const ITEMS: SurgeItem[] = [
  {
    name: "대파",
    tile: "/design/h-daepa.png",
    photo: "/design/veg-daepa.png",
    surge: "63%",
    price: "1,285",
    perMeal: "63",
    usage: "50",
    moreCount: 6,
    subs: [
      {
        name: "양배추",
        img: "/design/sub2-a.png",
        use: "볶음, 국, 무침",
        sim: 92,
        price: "354",
        delta: "-72.5%",
        deltaDown: true,
        saving: 49,
        top: true,
      },
      {
        name: "부추",
        img: "/design/sub2-b.png",
        use: "볶음, 전, 무침",
        sim: 87,
        price: "2,431",
        delta: "+89.1%",
        deltaDown: false,
        saving: -21,
      },
      {
        name: "쪽파",
        img: "/design/sub2-c.png",
        use: "볶음, 국, 고명",
        sim: 85,
        price: "1,876",
        delta: "+45.9%",
        deltaDown: false,
        saving: -11,
      },
    ],
    scenario: {
      subName: "양배추",
      curCost: "63원",
      subCost: "14원",
      diff: "-49원",
      rate: "-77.8%",
      sim: "92%",
      effect: "49",
      effectPct: "77.8%",
    },
  },
  {
    name: "시금치",
    tile: "/design/h-sigeumchi.png",
    photo: "/design/veg-sigeumchi.png",
    surge: "49%",
    price: "3,842",
    perMeal: "58",
    usage: "40",
    moreCount: 5,
    subs: [
      {
        name: "근대",
        img: "/design/rel-kkaennip.png",
        use: "국, 무침, 나물",
        sim: 94,
        price: "1,120",
        delta: "-70.9%",
        deltaDown: true,
        saving: 41,
        top: true,
      },
      {
        name: "미나리",
        img: "/design/rel-minari.png",
        use: "무침, 전, 국",
        sim: 88,
        price: "2,980",
        delta: "-22.4%",
        deltaDown: true,
        saving: 13,
      },
      {
        name: "아욱",
        img: "/design/sub-b.png",
        use: "국, 무침, 죽",
        sim: 82,
        price: "1,540",
        delta: "-59.9%",
        deltaDown: true,
        saving: 35,
      },
    ],
    scenario: {
      subName: "근대",
      curCost: "58원",
      subCost: "17원",
      diff: "-41원",
      rate: "-70.7%",
      sim: "94%",
      effect: "41",
      effectPct: "70.7%",
    },
  },
  {
    name: "감자",
    tile: "/design/h-gamja.png",
    photo: "/design/veg-gamja.png",
    surge: "57%",
    price: "2,310",
    perMeal: "46",
    usage: "20",
    moreCount: 4,
    subs: [
      {
        name: "고구마",
        img: "/design/h-gamja.png",
        use: "조림, 튀김, 찜",
        sim: 90,
        price: "1,540",
        delta: "-33.3%",
        deltaDown: true,
        saving: 15,
        top: true,
      },
      {
        name: "단호박",
        img: "/design/sub-a.png",
        use: "찜, 조림, 볶음",
        sim: 86,
        price: "2,890",
        delta: "+25.1%",
        deltaDown: false,
        saving: -12,
      },
      {
        name: "무",
        img: "/design/sub2-a.png",
        use: "국, 조림, 무침",
        sim: 78,
        price: "980",
        delta: "-57.6%",
        deltaDown: true,
        saving: 27,
      },
    ],
    scenario: {
      subName: "고구마",
      curCost: "46원",
      subCost: "31원",
      diff: "-15원",
      rate: "-32.6%",
      sim: "90%",
      effect: "15",
      effectPct: "32.6%",
    },
  },
];

const GREEN = "text-[#0C6C2C]"; // 절감·하락 진초록 (시안)

export default function SubstitutePage() {
  const [tab, setTab] = useState(0);
  const it = ITEMS[tab];

  return (
    <>
      <TopNav user="서울중학교 영양(교)사님" />

      <main id="main" className="mx-auto max-w-[90rem] px-4 pb-20 pt-5 sm:px-6 lg:px-8 lg:pb-8 lg:pt-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* ── 좌측 사이드바 ─────────────────────────── */}
          <SchoolSidebar
            active="대체 추천"
            changeButton
            guide="대체 추천 기능 사용법을 확인해보세요."
          />

          {/* ── 우측 메인 ─────────────────────────────── */}
          <div className="min-w-0 flex-1">
            {/* 브레드크럼 */}
            <nav aria-label="브레드크럼" className="flex items-center gap-1.5 text-[0.8rem] text-muted-foreground">
              <Link href="/" className="transition hover:text-brand">홈</Link>
              <ChevronRight className="size-3.5" aria-hidden />
              <span className="font-medium text-foreground/70">대체 추천</span>
            </nav>

            {/* 헤더: 제목 + 날짜 pill */}
            <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h1 className="text-[1.6rem] font-extrabold tracking-tight lg:text-[1.85rem]">
                  대체 식재료 추천
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  급등 품목을 영양·용도가 유사한 식재료로 대체하여 원가를 절감할 수 있습니다.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="flex items-center gap-2.5 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium shadow-sm transition hover:border-brand/40"
                >
                  <CalendarDays className="size-4 text-foreground/70" aria-hidden />
                  오늘 식단
                  <span aria-hidden className="h-4 w-px bg-border" />
                  <span className="tnum font-semibold">{DATE} (금)</span>
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium shadow-sm transition hover:border-brand/40 hover:text-brand"
                >
                  다른 날짜 식단 보기
                </button>
              </div>
            </div>

            {/* ── 급등 감지 배너 ─────────────────────── */}
            <section
              id="surge"
              aria-label="급등 품목 감지"
              className="card-soft mt-5 flex flex-col gap-4 px-5 py-4 xl:flex-row xl:items-center xl:gap-6 xl:px-7"
            >
              <div className="flex items-center gap-4">
                <BellRing className="size-10 shrink-0 text-surge" strokeWidth={1.5} aria-hidden />
                <div>
                  <p className="text-[1.05rem] font-bold">
                    급등 품목 <span className="tnum text-surge">3</span>개 감지
                  </p>
                  <p className="mt-0.5 text-[0.83rem] text-muted-foreground">
                    전년 동일 대비 +30% 이상 상승한 품목입니다.
                  </p>
                </div>
              </div>

              {/* 급등 품목 미니 카드 — 클릭 시 해당 탭으로 전환 */}
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
                {ITEMS.map((m, i) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setTab(i)}
                    aria-pressed={i === tab}
                    className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 text-left shadow-sm transition ${
                      i === tab ? "border-brand/40" : "border-border hover:border-brand/40"
                    }`}
                  >
                    <Image
                      src={m.tile}
                      alt=""
                      width={48}
                      height={48}
                      className="size-10 shrink-0 object-contain"
                    />
                    <span>
                      <span className="block text-[0.95rem] font-bold">{m.name}</span>
                      <span className="tnum block text-[1.05rem] font-extrabold leading-tight text-surge">
                        ↑ {m.surge}
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              <Link
                href="/report"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand hover:underline"
              >
                전체 급등 품목 보기 <ChevronRight className="size-4" aria-hidden />
              </Link>
            </section>

            {/* ── 탭 + 본문 그리드 ───────────────────── */}
            <div className="mt-5 flex flex-col gap-5 xl:flex-row xl:items-start">
              {/* 좌: 탭 + 추천 카드 */}
              <div className="min-w-0 flex-1">
                {/* 품목 탭 */}
                <div role="tablist" aria-label="급등 품목 선택" className="flex gap-4 border-b border-border sm:gap-6">
                  {ITEMS.map((m, i) => (
                    <button
                      key={m.name}
                      role="tab"
                      aria-selected={i === tab}
                      onClick={() => setTab(i)}
                      className={`-mb-px border-b-2 px-4 pb-3 text-[0.95rem] transition sm:px-6 ${
                        i === tab
                          ? "border-brand font-bold text-brand"
                          : "border-transparent font-medium text-foreground/60 hover:text-brand"
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>

                {/* 섹션 제목 */}
                <div className="mt-6 flex items-center gap-2.5">
                  <h2 className="text-lg font-bold">
                    &lsquo;{it.name}&rsquo;를 대체할 수 있는 식재료
                  </h2>
                  <span className="rounded-full bg-tint px-2.5 py-1 text-xs font-bold text-brand">
                    {it.subs.length}개 추천
                  </span>
                </div>

                {/* 추천 카드 3장 */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                  {it.subs.map((s, rank) => (
                    <article key={s.name} className="card-soft relative p-5">
                      {/* 순위 뱃지 — 카드 모서리에 겹침 */}
                      <span
                        aria-label={`${rank + 1}순위`}
                        className={`tnum absolute -left-2 -top-2 z-10 flex size-8 items-center justify-center rounded-lg text-[0.95rem] font-bold text-white shadow-sm ${
                          rank === 0 ? "bg-deep" : "bg-[#9aa39d]"
                        }`}
                      >
                        {rank + 1}
                      </span>
                      {s.top && (
                        <span className="absolute right-4 top-4 rounded-md bg-tint-strong px-2 py-1 text-[11px] font-bold text-brand">
                          추천 1순위
                        </span>
                      )}

                      {/* 사진 + 이름 + 용도 + 유사도 게이지 */}
                      <div className="mt-4 flex gap-4">
                        <Image
                          src={s.img}
                          alt={s.name}
                          width={80}
                          height={80}
                          className="size-[4.5rem] shrink-0 object-contain"
                        />
                        <div className="min-w-0 flex-1 pt-1">
<p className="text-lg font-bold">{s.name}</p>
                          <p className="mt-1 text-[0.83rem] text-muted-foreground">
                            용도: {s.use}
                          </p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <span className="shrink-0 text-xs text-muted-foreground">
                              영양 유사도
                            </span>
                            <span className="h-1.5 min-w-14 flex-1 overflow-hidden rounded-full bg-secondary">
                              <span
                                className="block h-full rounded-full bg-deep"
                                style={{ width: `${s.sim}%` }}
                              />
                            </span>
                            <span className="tnum shrink-0 text-sm font-bold">{s.sim}%</span>
                          </div>
                        </div>
                      </div>

                      {/* 현재가 · 대비 가격 */}
                      <dl className="mt-5 space-y-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">현재가 ({DATE})</dt>
                          <dd className={`tnum text-[1.02rem] font-bold ${s.deltaDown ? GREEN : ""}`}>
                            {s.price}원/kg
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-muted-foreground">{it.name} 대비 가격</dt>
                          <dd className={`tnum text-[1.02rem] font-bold ${s.deltaDown ? GREEN : "text-surge"}`}>
                            {s.delta}
                          </dd>
                        </div>
                      </dl>

                      {/* 1식당 절감 효과 박스 */}
                      <div
                        className={`mt-4 rounded-xl border p-4 ${
                          s.saving >= 0
                            ? "border-brand/10 bg-tint"
                            : "border-surge/10 bg-surge-bg"
                        }`}
                      >
                        <p className="text-[0.8rem] font-semibold">1식당 절감 효과 (예상)</p>
                        <p className={`mt-1 font-bold ${s.saving >= 0 ? GREEN : "text-surge"}`}>
                          <span className="tnum text-[1.6rem] font-extrabold leading-none">
                            {s.saving >= 0 ? s.saving : `-${Math.abs(s.saving)}`}
                          </span>
                          <span className="ml-0.5">
                            원 {s.saving >= 0 ? "절감" : "증가"}
                          </span>
                        </p>
                      </div>

                      {/* 대체하기 버튼 */}
                      <button
                        type="button"
                        className="mt-4 w-full rounded-lg border border-brand/50 bg-white py-2.5 text-sm font-bold text-brand transition hover:bg-tint"
                      >
                        이 식재료로 대체하기
                      </button>
                    </article>
                  ))}
                </div>

                {/* 더 보기 */}
                <button
                  type="button"
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-sm font-semibold text-foreground/80 shadow-sm transition hover:border-brand/40 hover:text-brand"
                >
                  더 많은 대체 식재료 보기 ({it.moreCount}개)
                  <ChevronDown className="size-4" aria-hidden />
                </button>

                {/* 산출 기준 노트 */}
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-muted px-4 py-3.5 text-[0.85rem] leading-relaxed text-muted-foreground">
                  <Info className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden />
                  <p>
                    영양 유사도는 1회 제공량(1인분) 기준 주요 영양성분(열량, 탄수화물, 단백질,
                    식이섬유, 비타민 등)을 비교하여 산출합니다.
                  </p>
                </div>
              </div>

              {/* 우: 현재 선택 품목 패널 */}
              <aside className="card-soft w-full p-5 xl:w-80 xl:shrink-0">
                <div className="flex items-center justify-between">
                  <h2 className="text-[1.02rem] font-bold">현재 선택 품목</h2>
                  <span className="badge-up rounded-md px-2.5 py-1 text-xs font-bold">급등</span>
                </div>

                {/* 품목 사진 + 이름 + 현재가 */}
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex size-24 shrink-0 items-center justify-center rounded-xl bg-muted">
                    <Image
                      src={it.photo}
                      alt={it.name}
                      width={72}
                      height={72}
                      className="size-16 object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{it.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      현재가{" "}
                      <span className="tnum font-semibold text-foreground">
                        {it.price}원/kg
                      </span>
                    </p>
                  </div>
                </div>

                <hr className="mt-5 border-border" />

                {/* 3분할 스탯 */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">전년 동일 대비</p>
                    <p className="tnum mt-1.5 text-xl font-extrabold text-surge">↑ {it.surge}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">1식당 원가</p>
                    <p className="mt-1.5 text-xl font-extrabold">
                      <span className="tnum">{it.perMeal}</span>
                      <span className="text-sm font-bold">원</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">식단 내 사용량</p>
                    <p className="mt-1.5 text-xl font-extrabold">
                      <span className="tnum">{it.usage}</span>
                      <span className="text-sm font-bold">g</span>
                      <span className="text-xs font-medium text-muted-foreground">/1인</span>
                    </p>
                  </div>
                </div>

                {/* 대체 시나리오 비교 */}
                <div className="mt-5 rounded-xl border border-border p-4">
                  <h3 className="text-sm font-bold">
                    대체 시나리오 비교{" "}
                    <span className="font-medium text-muted-foreground">(1식당 기준)</span>
                  </h3>

                  <div className="mt-3 grid grid-cols-[5rem_1fr_1fr] items-center gap-y-0 text-sm">
                    {/* 헤더 행 */}
                    <span className="border-b border-border pb-2" aria-hidden />
                    <span className="border-b border-border pb-2 text-center text-xs text-muted-foreground">
                      현재 ({it.name})
                    </span>
                    <span className="border-b border-border pb-2 text-center text-xs text-muted-foreground">
                      대체 ({it.scenario.subName})
                    </span>

                    {/* 식재료 가격 */}
                    <span className="pt-3 text-[0.83rem] text-muted-foreground">식재료 가격</span>
                    <span className="tnum pt-3 text-center font-semibold">{it.scenario.curCost}</span>
                    <span className={`tnum pt-3 text-center font-bold ${GREEN}`}>
                      {it.scenario.subCost}
                    </span>

                    {/* 원가 차이 */}
                    <span className="pt-3 text-[0.83rem] text-muted-foreground">원가 차이</span>
                    <span className="pt-3 text-center text-muted-foreground">-</span>
                    <span className={`tnum pt-3 text-center font-bold ${GREEN}`}>
                      {it.scenario.diff}
                    </span>

                    {/* 원가 절감률 */}
                    <span className="pt-3 text-[0.83rem] text-muted-foreground">원가 절감률</span>
                    <span className="pt-3 text-center text-muted-foreground">-</span>
                    <span className={`tnum pt-3 text-center font-bold ${GREEN}`}>
                      {it.scenario.rate}
                    </span>

                    {/* 영양 유사도 */}
                    <span className="pt-3 text-[0.83rem] text-muted-foreground">영양 유사도</span>
                    <span className="pt-3 text-center text-muted-foreground">-</span>
                    <span className={`tnum pt-3 text-center font-bold ${GREEN}`}>
                      {it.scenario.sim}
                    </span>
                  </div>

                  {/* 절감 효과 요약 박스 */}
                  <div className="mt-4 rounded-lg border border-brand/10 bg-tint p-3.5">
                    <p className="text-[0.8rem] font-semibold">1식당 절감 효과 (예상)</p>
                    <p className={`mt-1 font-bold ${GREEN}`}>
                      <span className="tnum text-[1.7rem] font-extrabold leading-none">
                        {it.scenario.effect}
                      </span>
                      <span className="ml-0.5">
                        원 절감 <span className="tnum">({it.scenario.effectPct})</span>
                      </span>
                    </p>
                  </div>
                </div>

                {/* 각주 */}
                <ul className="mt-4 space-y-1 text-xs leading-relaxed text-muted-foreground">
                  <li>* 급등 기준: 전년 동일 대비 +30% 이상</li>
                  <li>* 절감 효과는 선택지 미가정 기준입니다.</li>
                </ul>
              </aside>
            </div>

            {/* ── 중요 안내 밴드 ─────────────────────── */}
            <section
              aria-label="중요 안내"
              className="card-soft mt-5 flex flex-col gap-4 px-5 py-5 lg:flex-row lg:items-center lg:gap-5 lg:px-7"
            >
              <div className="flex shrink-0 items-center gap-3">
                <Sprout className="size-7 text-brand" strokeWidth={1.8} aria-hidden />
                <span className="text-[1.02rem] font-bold">중요 안내</span>
              </div>
              <p className="text-sm leading-relaxed text-foreground/70">
                대체 식재료 추천은 급식의 영양 기준과 조리 특성을 고려한 참고 정보입니다. 최종
                식단 결정은 영양(교)사의 판단에 따라 진행해주세요.
              </p>
              <button
                type="button"
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-white px-5 py-2.5 text-sm font-semibold shadow-sm transition hover:border-brand/40 hover:text-brand lg:ml-auto"
              >
                영양 기준 확인하기
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </section>
          </div>
        </div>
      </main>

      <MobileTabbar />
    </>
  );
}
