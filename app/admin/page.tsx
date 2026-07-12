import Image from "next/image";
import type { Metadata } from "next";
import {
  Bell,
  Calendar,
  ChartLine,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Database,
  ExternalLink,
  Info,
  LayoutDashboard,
  Monitor,
  Package,
  RefreshCw,
  School,
  Settings,
  TrendingUp,
} from "lucide-react";
import { TopNav } from "@/components/site/top-nav";
import { MobileTabbar } from "@/components/site/mobile-tabbar";
import { TrendChart, Spark } from "@/components/site/charts";

/**
 * 관리자 모니터 대시보드 — 디자인 시안 p38 구현.
 * 좌측 다크 사이드바(관리자 메뉴 + 센터 현황) + 우측 모니터링 메인.
 * 스탯 5카드 → 지도·TOP5·시세추이 → 수요공급·알림현황·시스템알림 → 출처 밴드.
 */

export const metadata: Metadata = {
  title: "관리자 모니터 · 든든시세",
  description: "서울 학교급식 수요와 시세 변동을 한눈에 모니터링하는 관리자 대시보드.",
};

/* ── 사이드바 메뉴 ─────────────────────────────── */
const SIDE_MENU = [
  { label: "대시보드", Icon: LayoutDashboard, active: true },
  { label: "학교 현황", Icon: School },
  { label: "급등 품목 모니터링", Icon: TrendingUp },
  { label: "수요 · 시세 분석", Icon: ChartLine },
  { label: "거래 및 공급 현황", Icon: Package },
  { label: "알림 관리", Icon: Bell },
  { label: "데이터 관리", Icon: Database },
  { label: "시스템 설정", Icon: Settings },
];

/* ── 센터 현황(사이드바 카드) ──────────────────── */
const CENTER_STATUS = [
  { icon: "/design/adm-school.png", label: "이용 학교 수", value: "1,095", unit: "개교", extra: "(81%)" },
  { icon: "/design/adm-facility.png", label: "급식 시설 수", value: "3,130", unit: "개소" },
  { icon: "/design/adm-supply.png", label: "일 평균 공급량", value: "134", unit: "톤" },
];

/* ── 지도 범례 (진초록 → 연그린) ───────────────── */
const MAP_LEGEND = [
  { color: "#2F8A50", range: "500 - 520" },
  { color: "#5BA878", range: "480 - 499" },
  { color: "#8CC4A2", range: "460 - 479" },
  { color: "#BBDCC7", range: "440 - 459" },
  { color: "#DCEEE2", range: "420 - 439" },
];

/* ── 급등 품목 TOP 5 ───────────────────────────── */
const TOP5 = [
  { rank: 1, name: "대파", price: "1,285", diff: "63%", peak: "1,302", peakAt: "2026.05" },
  { rank: 2, name: "감자", price: "1,125", diff: "57%", peak: "1,168", peakAt: "2026.03" },
  { rank: 3, name: "시금치", price: "2,687", diff: "49%", peak: "13,712", peakAt: "2025.07" },
  { rank: 4, name: "배추", price: "673", diff: "33%", peak: "698", peakAt: "2025.11" },
  { rank: 5, name: "양배추", price: "354", diff: "31%", peak: "362", peakAt: "2026.05" },
];

/* ── 시세 변동 추이 (전체 평균, 원/식) ─────────── */
const TREND_SERIES = [435, 442, 428, 450, 412, 426, 487];
const TREND_LABELS = ["'25.12", "'26.01", "'26.02", "'26.03", "'26.04", "'26.05", "'26.06"];

/* ── 수요·공급 현황 (주간) ─────────────────────── */
const SUPPLY_DEMAND = [
  {
    label: "예상 수요량",
    value: "1,012",
    diff: "↑ 3.6%",
    diffClass: "text-[#0C6C2C]",
    spark: [96, 104, 90, 106, 102, 112, 128],
    color: "#22874f",
  },
  {
    label: "예상 공급량",
    value: "1,145",
    diff: "↑ 2.1%",
    diffClass: "text-surge", // 시안: 공급량 증가율은 레드 표기
    spark: [92, 100, 88, 102, 98, 110, 126],
    color: "#22874f",
  },
  {
    label: "수급 균형",
    value: "133",
    diff: "↓ 1.2%",
    diffClass: "text-[#0C6C2C]",
    spark: [104, 112, 100, 138, 96, 84, 80],
    color: "#3B82F6",
  },
];

/* ── 학교별 급등 알림 현황 ─────────────────────── */
const SCHOOL_ALERTS = [
  { school: "서울중학교", region: "강남구", items: "대파, 시금치", at: "2026.06.12 09:15", done: false },
  { school: "개포초등학교", region: "강남구", items: "감자", at: "2026.06.12 09:05", done: false },
  { school: "대치중학교", region: "강남구", items: "대파", at: "2026.06.12 08:55", done: true },
  { school: "도곡초등학교", region: "강남구", items: "시금치, 감자", at: "2026.06.12 08:40", done: true },
  { school: "잠원중학교", region: "서초구", items: "대파", at: "2026.06.12 08:30", done: false },
];

/* ── 최근 시스템 알림 ──────────────────────────── */
const SYSTEM_ALERTS = [
  { icon: "/design/al-red.png", title: "급등 경보: 대파 (전년 대비 +63%)", sub: "5개교에서 사용 중", time: "09:15" },
  { icon: "/design/al-orange.png", title: "대체 추천 리포트 생성 완료", sub: "2026.06.12 산출 분석", time: "08:50" },
  { icon: "/design/al-refresh.png", title: "데이터 업데이트 완료", sub: "시세 데이터 최신화", time: "08:30" },
  { icon: "/design/al-blue.png", title: "시스템 점검 안내", sub: "06.14(토) 02:00 ~ 04:00", time: "어제" },
];

/* 카드 헤더 공통 — 제목 + 우측 액션 */
function CardHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[1.05rem] font-bold">{title}</h2>
      {children}
    </div>
  );
}

/* "더보기 >" 텍스트 링크 */
function MoreLink({ label = "더보기" }: { label?: string }) {
  return (
    <button
      type="button"
      className="inline-flex shrink-0 items-center gap-0.5 text-sm font-medium text-muted-foreground transition hover:text-brand"
    >
      {label} <ChevronRight className="size-4" aria-hidden />
    </button>
  );
}

/* 카드 우측 셀렉트 pill (▾) */
function SelectPill({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border bg-white px-3 py-1.5 text-sm font-medium text-foreground/80 transition hover:border-brand/40"
    >
      {label}
      <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
    </button>
  );
}

export default function AdminPage() {
  return (
    <>
      <TopNav user="센터 관리자" />

      <div className="flex min-h-[calc(100vh-4.5rem)]">
        {/* ══ 좌측 다크 사이드바 (lg+) ══════════════════ */}
        <aside className="hidden w-60 shrink-0 flex-col bg-gradient-to-b from-[#24344C] to-[#1B3A38] lg:flex">
          {/* 상단 타이틀 */}
          <div className="flex items-center gap-2.5 px-5 pb-2 pt-7 text-white">
            <Monitor className="size-5" strokeWidth={2} aria-hidden />
            <span className="text-[1.02rem] font-bold">관리자 모니터</span>
          </div>

          {/* 메뉴 */}
          <nav className="mt-3 flex flex-col gap-1 px-3" aria-label="관리자 메뉴">
            {SIDE_MENU.map(({ label, Icon, active }) => (
              <button
                key={label}
                type="button"
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[0.92rem] transition ${
                  active
                    ? "bg-[#33655A] font-bold text-white ring-1 ring-inset ring-white/25 shadow-[0_0_14px_rgba(122,224,168,0.18)]"
                    : "font-medium text-white/60 hover:text-white"
                }`}
              >
                <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                {label}
              </button>
            ))}
          </nav>

          {/* 센터 현황 카드 */}
          <div className="mx-4 mt-7 rounded-xl bg-white/[0.08] p-4">
            <p className="text-[0.85rem] font-bold text-white">서울친환경유통센터 현황</p>
            <div className="mt-4 flex flex-col gap-4">
              {CENTER_STATUS.map((s) => (
                <div key={s.label} className="flex items-center gap-3">
                  <Image
                    src={s.icon}
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0 rounded-lg object-contain"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white/60">{s.label}</p>
                    <p className="tnum text-lg font-bold leading-tight text-white">
                      {s.value}
                      <span className="ml-1 text-xs font-medium text-white/70">{s.unit}</span>
                      {s.extra && (
                        <span className="ml-1 text-xs font-bold text-[#7CE39E]">{s.extra}</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 기준일 */}
          <p className="mt-auto px-5 pb-6 pt-8 text-xs text-white/40">기준일: 2026.06.12</p>
        </aside>

        {/* ══ 우측 메인 ═════════════════════════════════ */}
        <main id="main" className="min-w-0 flex-1 bg-background px-4 pb-20 pt-7 sm:px-6 lg:px-8 lg:pb-8">
          {/* ── 1. 헤더 ─────────────────────────────── */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
              <p className="mt-2 text-[0.92rem] text-muted-foreground">
                서울 학교급식 수요와 시세 변동을 한눈에 모니터링하세요.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                className="inline-flex items-center gap-2.5 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:border-brand/40"
              >
                <Calendar className="size-4 text-foreground/70" aria-hidden />
                2026.06.12 (금)
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold text-brand shadow-sm transition hover:border-brand/40"
              >
                <RefreshCw className="size-4" aria-hidden />
                데이터 새로고침
              </button>
            </div>
          </div>

          {/* ── 2. 스탯 카드 5개 ─────────────────────── */}
          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {/* ① 오늘 급식 제공 학교 */}
            <div className="card-soft p-5">
              <div className="flex items-center gap-3.5">
                <Image src="/design/stat-school.png" alt="" width={44} height={44} className="size-9 shrink-0 object-contain 2xl:size-11" />
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-medium text-foreground/70">오늘 급식 제공 학교</p>
                  <p className="tnum mt-0.5 whitespace-nowrap text-[1.2rem] font-extrabold leading-none 2xl:text-[1.55rem]">
                    1,095<span className="ml-1 text-sm font-bold text-foreground/70">개교</span>
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs font-medium text-foreground/70">이용률 81%</p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E8EDE9]">
                <div className="h-full rounded-full bg-primary" style={{ width: "81%" }} />
              </div>
            </div>

            {/* ② 오늘 예상 급식 인원 */}
            <div className="card-soft p-5">
              <div className="flex items-center gap-3.5">
                <Image src="/design/stat-people.png" alt="" width={44} height={44} className="size-9 shrink-0 object-contain 2xl:size-11" />
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-medium text-foreground/70">오늘 예상 급식 인원</p>
                  <p className="tnum mt-0.5 whitespace-nowrap text-[1.2rem] font-extrabold leading-none 2xl:text-[1.55rem]">
                    842,125<span className="ml-1 text-sm font-bold text-foreground/70">명</span>
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                전일 대비 <span className="tnum font-bold text-surge">↑ 2.3%</span>
              </p>
            </div>

            {/* ③ 오늘 1식 평균 원가 */}
            <div className="card-soft p-5">
              <div className="flex items-center gap-3.5">
                <Image src="/design/stat-won.png" alt="" width={44} height={44} className="size-9 shrink-0 object-contain 2xl:size-11" />
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-medium text-foreground/70">오늘 1식 평균 원가</p>
                  <p className="tnum mt-0.5 whitespace-nowrap text-[1.2rem] font-extrabold leading-none 2xl:text-[1.55rem]">
                    487<span className="ml-1 text-sm font-bold text-foreground/70">원</span>
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                전일 대비 <span className="tnum font-bold text-[#0C6C2C]">↓ 4.2%</span>
              </p>
            </div>

            {/* ④ 급등 품목 수 */}
            <div className="card-soft p-5">
              <div className="flex items-center gap-3.5">
                <Image src="/design/stat-bell.png" alt="" width={44} height={44} className="size-9 shrink-0 object-contain 2xl:size-11" />
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-medium text-foreground/70">급등 품목 수</p>
                  <p className="tnum mt-0.5 whitespace-nowrap text-[1.2rem] font-extrabold leading-none text-surge 2xl:text-[1.55rem]">
                    3<span className="ml-1 text-sm font-bold text-foreground/70">개</span>
                  </p>
                </div>
              </div>
              <p className="tnum mt-3 text-xs font-bold text-surge">+30% 이상</p>
            </div>

            {/* ⑤ 대체 추천 활용률 */}
            <div className="card-soft p-5">
              <div className="flex items-center gap-3.5">
                <Image src="/design/stat-leaf.png" alt="" width={44} height={44} className="size-9 shrink-0 object-contain 2xl:size-11" />
                <div className="min-w-0">
                  <p className="text-[0.82rem] font-medium text-foreground/70">대체 추천 활용률</p>
                  <p className="tnum mt-0.5 whitespace-nowrap text-[1.2rem] font-extrabold leading-none 2xl:text-[1.55rem]">
                    27.6<span className="ml-1 text-sm font-bold text-foreground/70">%</span>
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">최근 7일 기준</p>
            </div>
          </section>

          {/* ── 3. 중단 3열: 지도 · TOP5 · 추이 ──────── */}
          <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.05fr_1fr_1fr]">
            {/* A. 지역별 1식 평균 원가 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead
                title={
                  <span className="inline-flex items-center gap-1.5">
                    지역별 1식 평균 원가
                    <CircleHelp className="size-4 text-muted-foreground" aria-hidden />
                  </span>
                }
              >
                <SelectPill label="원/식" />
              </CardHead>
              {/* 지도는 카드 폭 전체, 범례는 우측 오버레이 (시안 p38) */}
              <div className="relative mt-4">
                <Image
                  src="/design/seoul-map.png"
                  alt="서울 구별 1식 평균 원가 지도"
                  width={736}
                  height={620}
                  className="h-auto w-full object-contain"
                />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg bg-white/80 p-1.5 backdrop-blur-[2px]">
                  <p className="text-[11px] text-muted-foreground">(원/식)</p>
                  <ul className="mt-1.5 flex flex-col gap-1.5">
                    {MAP_LEGEND.map((l) => (
                      <li key={l.range} className="flex items-center gap-2">
                        <span
                          aria-hidden
                          className="size-3.5 rounded-[4px]"
                          style={{ backgroundColor: l.color }}
                        />
                        <span className="tnum text-[11px] text-foreground/70">{l.range}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* B. 급등 품목 TOP 5 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead title="급등 품목 TOP 5">
                <MoreLink />
              </CardHead>
              <div className="scroll-thin mt-3 overflow-x-auto">
                <table className="w-full min-w-[23rem] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="py-2.5 pl-1 text-left font-medium">품목</th>
                      <th className="py-2.5 text-right font-medium">현재가(원/kg)</th>
                      <th className="py-2.5 text-right font-medium">전년 동월 대비</th>
                      <th className="py-2.5 pr-1 text-right font-medium">최고가(시기)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TOP5.map((r) => (
                      <tr key={r.rank} className="border-b border-border last:border-0">
                        <td className="py-3.5 pl-1 font-semibold">
                          <span className="tnum mr-2.5 inline-block w-3 text-center font-medium text-foreground/60">
                            {r.rank}
                          </span>
                          {r.name}
                        </td>
                        <td className="tnum py-3.5 text-right">{r.price}</td>
                        <td className="tnum py-3.5 text-right font-bold text-surge">↑ {r.diff}</td>
                        <td className="tnum py-3.5 pr-1 text-right">
                          {r.peak}
                          <span className="ml-1 text-xs text-muted-foreground">({r.peakAt})</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* C. 시세 변동 추이 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead title="시세 변동 추이 (전체 평균)">
                <SelectPill label="6개월" />
              </CardHead>
              <p className="mt-3 text-xs text-muted-foreground">(원/식)</p>
              <TrendChart
                data={TREND_SERIES}
                labels={TREND_LABELS}
                yTicks={[0, 100, 200, 300, 400, 500, 600]}
                yMax={600}
                badge="487원"
                badgeSub="2026.06"
                height={260}
                width={420}
                id="adm-trend"
                className="mt-1 w-full"
              />
            </div>
          </section>

          {/* ── 4. 하단 3열: 수요공급 · 급등알림 · 시스템알림 ── */}
          <section className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.05fr_1fr_1fr]">
            {/* A. 수요·공급 현황 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead title="수요 · 공급 현황">
                <SelectPill label="주간" />
              </CardHead>
              <div className="mt-4 grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {SUPPLY_DEMAND.map((c, i) => (
                  <div
                    key={c.label}
                    className={`min-w-0 py-4 sm:py-0 ${i === 0 ? "sm:pr-3" : i === 1 ? "sm:px-3" : "sm:pl-3"}`}
                  >
                    <p className="whitespace-nowrap text-xs font-medium text-foreground/70">
                      {c.label}
                    </p>
                    <p className="tnum mt-1.5 whitespace-nowrap text-lg font-extrabold leading-none xl:text-[1.35rem]">
                      {c.value}
                      <span className="ml-0.5 text-xs font-bold text-foreground/70">톤</span>
                    </p>
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      전주 대비{" "}
                      <span className={`tnum whitespace-nowrap font-bold ${c.diffClass}`}>
                        {c.diff}
                      </span>
                    </p>
                    <Spark data={c.spark} color={c.color} height={72} className="mt-3 w-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* B. 학교별 급등 알림 현황 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead title="학교별 급등 알림 현황">
                <MoreLink />
              </CardHead>
              <div className="scroll-thin mt-3 overflow-x-auto">
                <table className="w-full min-w-[26rem] border-collapse text-[0.83rem]">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="py-2.5 pl-1 text-left font-medium">학교명</th>
                      <th className="py-2.5 text-left font-medium">지역</th>
                      <th className="py-2.5 text-left font-medium">급등 품목</th>
                      <th className="py-2.5 text-left font-medium">알림 일자</th>
                      <th className="py-2.5 pr-1 text-right font-medium">상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SCHOOL_ALERTS.map((a) => (
                      <tr key={a.school} className="border-b border-border last:border-0">
                        <td className="py-3 pl-1 font-semibold">{a.school}</td>
                        <td className="py-3 text-foreground/70">{a.region}</td>
                        <td className="py-3 text-foreground/70">{a.items}</td>
                        <td className="tnum whitespace-nowrap py-3 text-foreground/70">{a.at}</td>
                        <td className="py-3 pr-1 text-right">
                          <span
                            className={`inline-block rounded-md px-2 py-1 text-xs font-bold ${
                              a.done ? "badge-down" : "badge-up"
                            }`}
                          >
                            {a.done ? "확인" : "미확인"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* C. 최근 시스템 알림 */}
            <div className="card-soft p-5 lg:p-6">
              <CardHead title="최근 시스템 알림">
                <MoreLink label="전체 보기" />
              </CardHead>
              <ul className="mt-2 divide-y divide-border">
                {SYSTEM_ALERTS.map((a) => (
                  <li key={a.title} className="flex items-center gap-3 py-3.5">
                    <Image
                      src={a.icon}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 shrink-0 object-contain"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{a.title}</p>
                      <p className="tnum mt-0.5 truncate text-xs text-muted-foreground">{a.sub}</p>
                    </div>
                    <span className="tnum shrink-0 text-xs text-muted-foreground">{a.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ── 5. 데이터 출처 안내 밴드 ─────────────── */}
          <section className="card-soft mt-5 flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:px-6">
            <p className="flex items-center gap-2.5 text-sm text-foreground/70">
              <Info className="size-5 shrink-0 text-foreground/50" aria-hidden />
              모든 데이터는 가락시장 경매결과와 공공데이터와 NEIS 급식식단 데이터를 기반으로 합니다.
            </p>
            <button
              type="button"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:border-brand/40 lg:ml-auto lg:self-auto"
            >
              데이터 출처 및 기준 보기
              <ExternalLink className="size-4 text-muted-foreground" aria-hidden />
            </button>
          </section>
        </main>
      </div>

      <MobileTabbar />
    </>
  );
}
