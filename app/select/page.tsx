"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";

/**
 * 학교 검색 결과 — 디자인 시안 p11 구현.
 * 4단계 스테퍼 → 좌측 필터 패널 + 학교 카드 리스트 → 페이지네이션 → TIP 밴드.
 * 프로토타입: 검색 결과·수치는 시안 그대로 하드코딩.
 */

/* ── 4단계 스테퍼 ─────────────────────────────── */
const STEPS: {
  no: string;
  title: string;
  sub: string;
  state: "done" | "active" | "todo";
}[] = [
  { no: "01", title: "학교 검색", sub: "지역 또는 학교명을 검색하세요", state: "done" },
  { no: "02", title: "검색 결과", sub: "학교를 선택하여 식단을 확인하세요", state: "active" },
  { no: "03", title: "식단 확인", sub: "식단과 원가를 분석합니다", state: "todo" },
  { no: "04", title: "대체 추천", sub: "급등 품목의 대안을 확인하세요", state: "todo" },
];

/* ── 검색 결과 학교 (시안 수치 그대로) ─────────── */
const SCHOOLS = [
  {
    name: "서울중학교",
    tile: "/design/tile-01.png",
    level: "중학교",
    address: "서울특별시 강남구 개포로 123",
    tags: ["직영", "남녀공학"],
    menu: ["차조밥, 쇠고기무국, 닭갈비, 도토리묵무침,", "배추김치, 우유"],
    cost: 487,
    delta: -13.0,
    highlight: true, // 카드 그린 하이라이트 + 채움 버튼
  },
  {
    name: "개포중학교",
    tile: "/design/tile-03.png",
    level: "중학교",
    address: "서울특별시 강남구 개포로 456",
    tags: ["직영", "남녀공학"],
    menu: ["현미밥, 미소된장국, 돈육수육, 숙주나물무침,", "배추김치, 요구르트"],
    cost: 512,
    delta: 8.7,
    highlight: false,
  },
  {
    name: "대치중학교",
    tile: "/design/tile-08.png",
    level: "중학교",
    address: "서울특별시 강남구 선릉로 789",
    tags: ["위탁", "남녀공학"],
    menu: ["잡곡밥, 순두부찌개, 제육볶음, 콩나물무침,", "깍두기, 우유"],
    cost: 468,
    delta: -5.2,
    highlight: false,
  },
  {
    name: "도곡중학교",
    tile: "/design/tile-16.png",
    level: "중학교",
    address: "서울특별시 강남구 도곡로 111",
    tags: ["직영", "남녀공학"],
    menu: ["보리밥, 북어국, 오징어볶음, 시금치나물,", "배추김치, 요구르트"],
    cost: 501,
    delta: 11.3,
    highlight: false,
  },
  {
    name: "일원중학교",
    tile: "/design/tile-02.png",
    level: "중학교",
    address: "서울특별시 강남구 일원로 222",
    tags: ["위탁", "남녀공학"],
    menu: ["기장밥, 된장국, 닭안심샐러드, 감자조림,", "배추김치, 우유"],
    cost: 475,
    delta: -2.1,
    highlight: false,
  },
];

const SCHOOL_TYPES = ["전체", "중학교", "고등학교", "초등학교", "특수학교"];
const MEAL_TYPES = ["전체", "직영", "위탁"];

/* ── 커스텀 체크박스 (체크 시 그린 채움 + 흰 체크) ── */
function CheckItem({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-[0.9rem] text-foreground/80">
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span
        aria-hidden
        className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition ${
          checked
            ? "border-primary bg-primary text-white"
            : "border-input bg-white text-transparent"
        }`}
      >
        <Check className="size-3" strokeWidth={3.5} />
      </span>
      {label}
    </label>
  );
}

export default function SelectPage() {
  const [query, setQuery] = useState("서울중학교");
  const [schoolTypes, setSchoolTypes] = useState<Record<string, boolean>>({ 전체: true });
  const [mealTypes, setMealTypes] = useState<Record<string, boolean>>({ 전체: true });

  const resetFilters = () => {
    setQuery("");
    setSchoolTypes({ 전체: true });
    setMealTypes({ 전체: true });
  };

  return (
    <>
      <TopNav />
      <main id="main" className="relative overflow-hidden pb-20 lg:pb-8">
        {/* 좌측 하단 잎사귀 배경 (은은하게) */}
        <Image
          src="/design/leaf-bg.png"
          alt=""
          aria-hidden
          width={1415}
          height={1111}
          className="pointer-events-none absolute -bottom-16 -left-14 w-[24rem] opacity-30"
        />

        <div className="relative mx-auto max-w-[90rem] px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          {/* ── 1) 4단계 스테퍼 ─────────────────────── */}
          <ol className="card-soft grid gap-1 rounded-2xl p-2 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:rounded-full lg:px-3 lg:py-2">
            {STEPS.map((s) => (
              <li
                key={s.no}
                aria-current={s.state === "active" ? "step" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 lg:px-5 ${
                  s.state === "active"
                    ? "bg-tint"
                    : s.state === "done"
                      ? "border border-border bg-white"
                      : ""
                }`}
              >
                <span
                  className={`tnum flex size-10 shrink-0 items-center justify-center rounded-full text-[0.95rem] font-bold lg:size-11 ${
                    s.state === "active"
                      ? "bg-primary text-white shadow-sm"
                      : s.state === "done"
                        ? "bg-tint text-brand"
                        : "border border-border bg-white text-muted-foreground"
                  }`}
                >
                  {s.no}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[0.95rem] font-bold ${
                      s.state === "active"
                        ? "text-brand"
                        : s.state === "done"
                          ? "text-foreground"
                          : "text-foreground/70"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span
                    className={`block text-xs ${
                      s.state === "active" ? "font-medium text-brand/80" : "text-muted-foreground"
                    }`}
                  >
                    {s.sub}
                  </span>
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
            {/* ── 2) 좌측 필터 패널 ───────────────────── */}
            <aside className="card-soft shrink-0 p-5 lg:sticky lg:top-24 lg:w-64">
              <h2 className="text-[1.05rem] font-bold">학교 검색</h2>

              {/* 검색어 입력 */}
              <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-input bg-white px-3.5 py-2.5 focus-within:border-brand">
                <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="학교명 검색"
                  className="min-w-0 flex-1 bg-transparent text-[0.9rem] outline-none placeholder:text-muted-foreground/70"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="검색어 지우기"
                    onClick={() => setQuery("")}
                    className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-muted-foreground/50 text-white transition hover:bg-muted-foreground"
                  >
                    <X className="size-3" strokeWidth={3} aria-hidden />
                  </button>
                )}
              </div>

              {/* 지역 선택 */}
              <p className="mt-5 text-[0.95rem] font-bold">지역 선택</p>
              {["서울특별시", "강남구"].map((region) => (
                <button
                  key={region}
                  type="button"
                  className="mt-2.5 flex w-full items-center justify-between rounded-xl border border-input bg-white px-3.5 py-2.5 text-[0.9rem] font-medium transition hover:border-brand/40"
                >
                  {region}
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                </button>
              ))}

              {/* 학교 유형 */}
              <p className="mt-5 text-[0.95rem] font-bold">학교 유형</p>
              <div className="mt-3 flex flex-col gap-2.5">
                {SCHOOL_TYPES.map((t) => (
                  <CheckItem
                    key={t}
                    label={t}
                    checked={!!schoolTypes[t]}
                    onToggle={() => setSchoolTypes((v) => ({ ...v, [t]: !v[t] }))}
                  />
                ))}
              </div>

              {/* 급식 운영 형태 */}
              <p className="mt-5 text-[0.95rem] font-bold">급식 운영 형태</p>
              <div className="mt-3 flex flex-col gap-2.5">
                {MEAL_TYPES.map((t) => (
                  <CheckItem
                    key={t}
                    label={t}
                    checked={!!mealTypes[t]}
                    onToggle={() => setMealTypes((v) => ({ ...v, [t]: !v[t] }))}
                  />
                ))}
              </div>

              {/* 검색 / 초기화 버튼 */}
              <button
                type="button"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-[0.95rem] font-bold text-white shadow-sm transition hover:opacity-90"
              >
                <Search className="size-4" strokeWidth={2.5} aria-hidden />
                검색하기
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-[0.9rem] font-medium text-foreground/80 transition hover:border-brand/40 hover:text-brand"
              >
                <RotateCcw className="size-4" aria-hidden />
                검색 조건 초기화
              </button>
            </aside>

            {/* ── 3) 메인: 검색 결과 ──────────────────── */}
            <section className="min-w-0 flex-1">
              <h1 className="text-[1.75rem] font-bold">학교 검색 결과</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                검색 조건에 맞는 학교급식을 확인하고 식단을 불러오세요.
              </p>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-[0.95rem] font-medium">
                  검색 결과 <span className="tnum font-bold text-brand">128</span>개 학교
                </p>
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-5 rounded-lg border border-border bg-white px-4 py-2 text-sm font-medium text-foreground/80 shadow-sm transition hover:border-brand/40"
                >
                  정확도순
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                </button>
              </div>

              {/* ── 4) 학교 카드 리스트 ───────────────── */}
              <div className="mt-3.5 flex flex-col gap-3.5">
                {SCHOOLS.map((s) => {
                  const down = s.delta < 0;
                  return (
                    <article
                      key={s.name}
                      className={`rounded-2xl border p-4 transition hover:shadow-md lg:px-6 lg:py-5 ${
                        s.highlight
                          ? "border-primary bg-[#F5FAF6] shadow-[0_2px_12px_rgba(12,148,68,0.08)]"
                          : "border-border bg-white"
                      }`}
                    >
                      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_13rem_auto] xl:items-center xl:gap-0">
                        {/* 타일 아이콘 + 학교 정보 */}
                        <div className="flex items-center gap-4 xl:pr-6">
                          <Image
                            src={s.tile}
                            alt=""
                            width={254}
                            height={247}
                            className="size-14 shrink-0 rounded-xl object-contain"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="truncate text-lg font-bold">{s.name}</h2>
                              <span className="shrink-0 rounded-full bg-tint-strong px-2.5 py-0.5 text-xs font-bold text-brand">
                                {s.level}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-sm text-muted-foreground">
                              {s.address}
                            </p>
                            <div className="mt-2 flex gap-1.5">
                              {s.tags.map((t) => (
                                <span
                                  key={t}
                                  className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* 오늘의 급식 */}
                        <div className="border-t border-border pt-4 xl:border-l xl:border-t-0 xl:px-6 xl:py-1">
                          <p className="text-sm font-bold">오늘의 급식</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-foreground/75">
                            {s.menu[0]}
                            <br className="hidden xl:block" /> {s.menu[1]}
                          </p>
                        </div>

                        {/* 1식 예상 원가 */}
                        <div className="border-t border-border pt-4 xl:border-l xl:border-t-0 xl:py-1 xl:pl-6">
                          <p className="text-sm font-bold">1식 예상 원가</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p className="tnum text-[1.7rem] font-extrabold leading-none">
                              {s.cost}
                              <span className="ml-0.5 text-sm font-bold">원</span>
                            </p>
                            <span
                              className={`tnum rounded-md px-1.5 py-0.5 text-xs font-bold ${
                                down ? "badge-down" : "badge-up"
                              }`}
                            >
                              {down ? "↓" : "↑"} {Math.abs(s.delta).toFixed(1)}%
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-muted-foreground">(전월 대비)</p>
                        </div>

                        {/* 선택하기 */}
                        <div className="xl:pl-6">
                          <Link
                            href="/report"
                            className={`flex items-center justify-center rounded-xl px-8 py-2.5 text-[0.95rem] font-bold transition xl:w-[8.5rem] ${
                              s.highlight
                                ? "bg-primary text-white shadow-md hover:opacity-90"
                                : "border border-primary/60 bg-white text-brand hover:bg-tint"
                            }`}
                          >
                            선택하기
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* ── 5) 페이지네이션 ───────────────────── */}
              <div className="mt-6 flex flex-col items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
                <span className="hidden lg:block" aria-hidden />
                <nav aria-label="페이지 이동" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="이전 페이지"
                    className="flex size-9 items-center justify-center rounded-lg border border-border bg-white text-foreground/60 shadow-sm transition hover:text-brand"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-current="page"
                    className="tnum flex size-9 items-center justify-center rounded-lg bg-primary text-[0.9rem] font-bold text-white shadow-sm"
                  >
                    1
                  </button>
                  {[2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="tnum flex size-9 items-center justify-center rounded-lg text-[0.9rem] font-medium text-foreground/70 transition hover:bg-white hover:text-brand"
                    >
                      {n}
                    </button>
                  ))}
                  <span className="flex size-9 items-center justify-center leading-none text-muted-foreground" aria-hidden>
                    ⋯
                  </span>
                  <button
                    type="button"
                    className="tnum flex size-9 items-center justify-center rounded-lg text-[0.9rem] font-medium text-foreground/70 transition hover:bg-white hover:text-brand"
                  >
                    13
                  </button>
                  <button
                    type="button"
                    aria-label="다음 페이지"
                    className="flex size-9 items-center justify-center rounded-lg border border-border bg-white text-foreground/60 shadow-sm transition hover:text-brand"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                  </button>
                </nav>
                <button
                  type="button"
                  className="flex items-center gap-4 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground/80 shadow-sm transition hover:border-brand/40 lg:justify-self-end"
                >
                  10개씩 보기
                  <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                </button>
              </div>

              {/* ── 6) TIP 밴드 ───────────────────────── */}
              <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-tint px-5 py-4 lg:flex-row lg:items-center lg:gap-4">
                <div className="flex items-center gap-3">
                  <Image
                    src="/design/tip-circle.png"
                    alt=""
                    width={400}
                    height={400}
                    className="size-10 shrink-0"
                  />
                  <span className="shrink-0 text-[0.95rem] font-extrabold text-brand">TIP</span>
                  <p className="text-sm leading-relaxed text-foreground/80">
                    학교명을 선택하면 NEIS 공개 식단 데이터를 불러오고, 가락시장 시세로 1식
                    원가를 계산합니다.
                  </p>
                </div>
                <button
                  type="button"
                  className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium shadow-sm transition hover:border-brand/40 hover:text-brand lg:ml-auto lg:self-auto"
                >
                  NEIS 데이터 제공 안내
                  <ExternalLink className="size-4 text-muted-foreground" aria-hidden />
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
      <MobileTabbar />
    </>
  );
}
