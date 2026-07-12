import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight, History, Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";
import { TrendChart } from "@/components/site/charts";
import { LimitsModal } from "@/components/site/limits-modal";

/**
 * 든든시세 랜딩 — 디자인 시안 p3 구현.
 * 히어로(채소 상자 배경 + 오늘의 원가 요약 카드) → 학교 검색 밴드
 * → 최근 조회 학교 + 든든시세란? → 데이터 출처 푸터.
 */

const CHIPS = [
  {
    icon: "/design/feat-chart.png",
    title: "실시간 시세 반영",
    sub: "가락시장 경락가 데이터",
  },
  {
    icon: "/design/feat-bell.png",
    title: "급등 정보",
    sub: "전년 동월 대비 분석",
  },
  {
    icon: "/design/m-leafy.png",
    title: "대체 식재료 추천",
    sub: "영양·용도·유사도 기반",
  },
];

const FILTERS = ["시/도 전체", "시/군/구 전체", "학교급 전체", "학교 유형 전체"];

const RECENT = [
  { name: "서울중학교", region: "서울특별시 강남구", level: "중학교" },
  { name: "한빛고등학교", region: "서울특별시 서초구", level: "고등학교" },
  { name: "푸른초등학교", region: "서울특별시 송파구", level: "초등학교" },
  { name: "미래중학교", region: "경기도 성남시", level: "중학교" },
];

/** 최근 6개월 1식당 원가(원) — 시안 곡선 재현 */
const COST_SERIES = [430, 345, 480, 405, 590, 487];
const COST_LABELS = ["1월", "2월", "3월", "4월", "5월", "6월"];

function SchoolIcon({ variant }: { variant: number }) {
  // 시안의 그린 라인 학교 아이콘(카드마다 형태 변형)
  const paths = [
    "M4 21h16M5 21v-8l7-5 7 5v8M9 21v-4h6v4M12 8V5m0 0h2.5M10 13.5h4",
    "M4 21h16M6 21V10l6-4 6 4v11M10 21v-5h4v5M12 6V3.5m0 0h2M9 12h6",
    "M4 21h16M7 21V8h10v13M10 21v-4h4v4M9 8V5h6v3M11 11h2m-2 3h2",
    "M4 21h16M5 21V11l7-5 7 5v10M10 21v-5h4v5M12 6V3m0 0h2.5M12 12a1.5 1.5 0 1 0 0 .01",
  ];
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-9 text-brand"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[variant % paths.length]} />
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <TopNav />
      <main id="main" className="pb-16 lg:pb-0">
        {/* ── 히어로 ─────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          {/* 채소 상자 배경 (시안 p6) — 데스크톱만, 모바일은 인라인 이미지 */}
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-cover bg-right lg:block"
            style={{ backgroundImage: "url(/design/hero-bg.png)" }}
          />
          <div
            aria-hidden
            className="absolute inset-0 hidden bg-gradient-to-r from-white/70 via-white/35 to-transparent lg:block"
          />

          <div className="relative mx-auto grid max-w-[90rem] gap-10 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[1fr_38rem] lg:gap-10 lg:px-8 lg:pb-20 lg:pt-16 xl:grid-cols-[1fr_44rem] xl:gap-14">
            {/* 좌: 카피 + 기능 칩 */}
            <div className="flex flex-col justify-center">
              <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-3 lg:block">
                <div>
                  <p className="text-base font-medium text-foreground/60 lg:text-xl">
                    식단을 입력하면,
                  </p>
                  <h1 className="mt-2 text-[1.9rem] font-extrabold leading-[1.22] tracking-tight sm:text-[2.4rem] lg:text-[2.9rem] xl:text-[3.4rem]">
                    오늘의 <span className="text-brand">원가</span>와
                    <br />
                    내일의 <span className="text-brand">대안</span>을
                    <br />
                    한눈에.
                  </h1>
                  <p className="mt-4 text-[0.85rem] leading-relaxed text-foreground/60 lg:mt-6 lg:text-base">
                    가락시장 경락 데이터를 기반으로
                    <br />
                    급등 품목의 대체 식재료까지 추천해드립니다.
                  </p>
                </div>
                {/* 모바일 전용 채소 상자 (시안 p45) */}
                <Image
                  src="/design/veg-box.png"
                  alt=""
                  width={775}
                  height={1115}
                  priority
                  className="w-full max-w-[13rem] justify-self-end lg:hidden"
                />
              </div>

              <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3 lg:mt-12 xl:mt-14">
                {CHIPS.map((c) => (
                  <div
                    key={c.title}
                    className="card-soft flex flex-col items-center gap-2 px-2 py-4 text-center 2xl:flex-row 2xl:items-center 2xl:gap-3 2xl:px-4 2xl:py-3.5 2xl:text-left"
                  >
                    <Image
                      src={c.icon}
                      alt=""
                      width={44}
                      height={44}
                      className="size-9 shrink-0 object-contain 2xl:size-10"
                    />
                    <div className="min-w-0">
                      <p className="whitespace-nowrap text-[0.8rem] font-bold 2xl:text-[0.92rem]">
                        {c.title}
                      </p>
                      <p className="mt-0.5 whitespace-nowrap text-[10.5px] leading-snug text-muted-foreground 2xl:mt-0 2xl:text-xs">
                        {c.sub}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 우: 오늘의 원가 요약 카드 */}
            <div className="card-soft bg-white/80 p-5 backdrop-blur-sm lg:p-7">
              <h2 className="text-lg font-bold">오늘의 원가 요약</h2>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-white p-4">
                  <p className="text-sm font-medium text-foreground/70">1식당 예상 원가</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <p className="tnum text-[2rem] font-extrabold leading-none">
                      487<span className="ml-0.5 text-base font-bold">원</span>
                    </p>
                    <span className="badge-down rounded-md px-1.5 py-0.5 text-xs font-bold">
                      ↓ 13.0%
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">(전월 대비)</p>
                </div>
                <div className="rounded-xl border border-border bg-white p-4">
                  <p className="text-sm font-medium text-foreground/70">위험 품목</p>
                  <p className="tnum mt-1.5 text-[2rem] font-extrabold leading-none text-surge">
                    3<span className="ml-0.5 text-base font-bold">개</span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">급등 품목 일일</p>
                </div>
                <div className="rounded-xl border border-border bg-white p-4">
                  <p className="text-sm font-medium text-foreground/70">급등률 최대</p>
                  <p className="tnum mt-1.5 text-[2rem] font-extrabold leading-none text-surge">
                    +63<span className="ml-0.5 text-base font-bold">%</span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">(대파)</p>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-border bg-white p-4">
                <p className="text-sm font-bold">1식당 원가 추이 (최근 6개월)</p>
                <TrendChart
                  data={COST_SERIES}
                  labels={COST_LABELS}
                  yTicks={[0, 300, 600, 900]}
                  yUnit="원"
                  yMax={900}
                  badge="487원"
                  height={230}
                  id="hero"
                  className="mt-2 w-full"
                />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3.5">
                <p className="text-xs text-muted-foreground">
                  * 표준 식단 기준 / 청과(농산) 원가
                </p>
                <Link
                  href="/report"
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
                >
                  자세히 보기 <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── 학교 검색 밴드 ─────────────────────────────── */}
        <section className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8">
          <div className="card-soft px-5 py-8 lg:px-14 lg:py-10">
            <h2 className="text-center text-xl font-bold lg:text-[1.7rem]">
              학교를 검색하고 오늘의 식단 원가를 확인해보세요
            </h2>

            <form action="/select" className="mt-7">
              <div className="flex items-stretch gap-0 overflow-hidden rounded-xl border border-input bg-white focus-within:border-brand">
                <span className="flex items-center pl-4 text-muted-foreground">
                  <Search className="size-5" aria-hidden />
                </span>
                <input
                  name="q"
                  placeholder="학교명 또는 지역명을 입력하세요 (예: 서울중학교)"
                  className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[0.95rem] outline-none placeholder:text-muted-foreground/70"
                />
                {/* 모바일: 그린 아이콘 버튼 / 데스크톱: 네이비 검색 pill (시안 p3·p45) */}
                <button
                  type="submit"
                  aria-label="검색"
                  className="m-1.5 flex shrink-0 items-center justify-center rounded-lg bg-primary px-3.5 text-white transition hover:opacity-90 lg:hidden"
                >
                  <Search className="size-4.5" aria-hidden />
                </button>
                <button
                  type="submit"
                  className="m-1.5 hidden shrink-0 rounded-lg bg-navy px-10 text-[0.95rem] font-bold text-white transition hover:opacity-90 lg:block"
                >
                  검색
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:border-brand/40 lg:justify-start lg:gap-6"
                  >
                    {f}
                    <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
                  </button>
                ))}
                <button
                  type="button"
                  className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:border-brand/40 lg:col-span-1 lg:ml-auto"
                >
                  상세검색
                  <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ── 최근 조회 학교 + 든든시세란? ───────────────── */}
        <section className="mx-auto grid max-w-[90rem] gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[1fr_24rem] lg:px-8 lg:py-6">
          <div className="card-soft p-5 lg:p-6">
            <div className="flex items-center gap-2">
              <History className="size-[18px] text-foreground/60" aria-hidden />
              <h2 className="text-[1.05rem] font-bold">최근 조회 학교</h2>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {RECENT.map((s, i) => (
                  <Link
                    key={s.name}
                    href="/select"
                    className="rounded-xl border border-border bg-white p-4 transition hover:border-brand/40 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <SchoolIcon variant={i} />
                      <div className="min-w-0">
                        <p className="truncate font-bold">{s.name}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {s.region}
                        </p>
                        <span className="mt-2 inline-block rounded-md bg-tint-strong px-2 py-0.5 text-[11px] font-semibold text-brand">
                          {s.level}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <button
                type="button"
                aria-label="다음 학교 보기"
                className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-border bg-white text-foreground/60 shadow-sm transition hover:text-brand xl:flex"
              >
                <ChevronRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          <div className="card-soft relative overflow-hidden p-5 lg:p-6">
            <h2 className="text-[1.05rem] font-bold">든든시세란?</h2>
            <p className="mt-3 max-w-[15.5rem] text-sm leading-relaxed text-muted-foreground">
              가락시장 경락 시세를 학교급식 식단의 원가로 변환하고, 급등 품목의
              대체 식재료를 추천하는 웹 서비스입니다.
            </p>
            <Link
              href="/select"
              className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
            >
              서비스 자세히 보기 <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Image
              src="/design/bowl.png"
              alt=""
              width={150}
              height={126}
              className="pointer-events-none absolute -bottom-1 right-4 w-[8.5rem]"
            />
          </div>
        </section>

        {/* ── 푸터: 데이터 출처 ──────────────────────────── */}
        <footer className="mt-4 border-t border-border bg-white">
          <div className="mx-auto flex max-w-[90rem] flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div className="flex flex-col gap-4 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:gap-0 sm:divide-x sm:divide-border [&>div]:sm:px-6 [&>div:first-child]:sm:pl-0">
              <div className="flex items-center pr-6 font-semibold text-foreground/70">
                데이터 출처
              </div>
              <div>
                서울시농수산식품공사 가락시장 경락 데이터
                <br />
                (2024.7 ~ 2026.6, 24개월 149만여 건)
              </div>
              <div>
                NEIS 교육정보 개방포털 API
                <br />
                (급식식단 정보)
              </div>
              <div className="flex items-center">
                본 서비스는 공공데이터를 활용하여 제공됩니다.
              </div>
            </div>
            <div className="flex items-center gap-6 lg:ml-auto">
              <LimitsModal />
              <Image
                src="/design/agro-logo.png"
                alt="서울시농수산식품공사"
                width={188}
                height={38}
                className="h-8 w-auto opacity-90"
              />
            </div>
          </div>
        </footer>
      </main>
      <MobileTabbar />
    </>
  );
}
