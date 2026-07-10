import Link from "next/link";
import { Section, SectionHeader } from "@/components/site/section";
import { Reveal, RevealLines } from "@/components/site/reveal";
import { Magnetic } from "@/components/site/magnetic";
import { Cursor } from "@/components/site/cursor";
import { Sparkline } from "@/components/site/sparkline";
import { DataBadge, SourceNote } from "@/components/site/provenance";
import { LimitsModal } from "@/components/site/limits-modal";
import { Button } from "@/components/ui/button";
import {
  mealCost,
  maxSwingPct,
  substitutionSaving,
  weeklyCostSeries,
  ingredients,
  isSurge,
  CENTER,
  won,
} from "@/lib/report-data";

/**
 * 든든시세 랜딩 — 프로토타입 링크를 연 심사자의 첫 화면.
 * 서비스 흐름(식단→원가→시세→대체→모니터링)과 실증 수치를 한 페이지에.
 * 디자인 시스템은 모두솔 홈에서 이식, 콘텐츠는 든든시세 신규.
 */

const STEPS = [
  {
    no: "STEP 1",
    title: "식단을 불러옵니다",
    body: "학교 검색만으로 NEIS 급식식단을 자동 로드. 직접 입력도 병행합니다.",
    href: "/select",
    cta: "식단 불러오기",
  },
  {
    no: "STEP 2",
    title: "1인 원가를 봅니다",
    body: "메뉴를 식재료로 분해하고 가락 경락 시세로 1인 원가와 변동률을 산출합니다.",
    href: "/report",
    cta: "원가 리포트",
  },
  {
    no: "STEP 3",
    title: "대체를 추천받습니다",
    body: "급등 품목에 영양·용도가 유사한 대체 식재료를 추천해 절감 여지를 제시합니다.",
    href: "/prices",
    cta: "시세·추이",
  },
];

const SCREENS = [
  { href: "/select", label: "식단 불러오기", desc: "NEIS 연동 · 학교 검색" },
  { href: "/report", label: "원가 리포트", desc: "1식 원가 · 급등 · 대체" },
  { href: "/prices", label: "시세 조회", desc: "24개월 추이 · 히트맵" },
  { href: "/admin", label: "관리자 모니터링", desc: "센터·공사 대시보드" },
];

export default function Home() {
  const swing = maxSwingPct();
  const saving = substitutionSaving();
  const surges = ingredients.filter(isSurge).length;

  const stats = [
    { value: `${swing.toFixed(0)}%`, label: "표준 식단 원가 최대 변동", sub: "최근 12주 추이" },
    { value: won(saving), label: "1식당 절감 여지", sub: "채택률 미가정" },
    { value: CENTER.facilities.toLocaleString("ko-KR"), label: "대상 급식시설", sub: "서울친환경유통센터" },
    { value: `${surges}건`, label: "이번 주 급등 품목", sub: "전년비 +30%↑" },
  ];

  return (
    <>
      <Cursor />
      <main id="main">
        {/* ── Hero ─────────────────────────────────────────── */}
        <Section className="flex min-h-[86vh] flex-col justify-center">
          <Reveal>
            <div className="flex flex-wrap items-center gap-3">
              <span className="kicker text-brand">가락시장 시세 × 학교급식</span>
              <DataBadge />
            </div>
          </Reveal>
          <RevealLines
            as="h1"
            text={"가락시장 시세로\n식단 원가를 미리 봅니다"}
            className="display mt-6 block text-[clamp(2.5rem,7vw,6rem)] leading-[0.95]"
            delay={0.05}
          />
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              든든시세는 가락시장 경락 데이터를 학교급식 현장의 언어인 ‘식단 1인
              원가’로 번역하는 웹 서비스입니다. 영양(교)사가 식단을 입력하면
              식재료별 도매 시세 추이와 원가 변동을 즉시 확인하고, 급등 품목에
              대한 대체 식재료를 추천받습니다.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Button asChild size="lg" className="rounded-full px-8">
                  <Link href="/select">식단 원가 미리보기</Link>
                </Button>
              </Magnetic>
              <Button asChild variant="ghost" size="lg" className="rounded-full">
                <Link href="/admin">관리자 화면 보기</Link>
              </Button>
            </div>
          </Reveal>

          {/* 실증 수치 스트립 */}
          <Reveal delay={0.4}>
            <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col gap-1 bg-background p-6">
                  <span className="display tnum text-3xl lg:text-4xl">{s.value}</span>
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="text-xs text-muted-foreground">{s.sub}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.45}>
            <SourceNote className="mt-4" />
          </Reveal>
        </Section>

        {/* ── How it works ─────────────────────────────────── */}
        <Section className="border-t border-border">
          <SectionHeader
            kicker="How it works"
            title={"식단에서 원가까지\n세 걸음"}
            description="발주 이전 단계의 원가 의사결정을 돕습니다. 기존 조달·수발주 시스템을 대체하지 않고 앞단을 보완합니다."
          />
          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.no} delay={i * 0.06}>
                <Link
                  href={s.href}
                  data-cursor
                  className="group flex h-full flex-col gap-4 rounded-2xl border border-border p-8 transition hover:border-foreground/40 hover:shadow-sm"
                >
                  <span className="kicker text-brand">{s.no}</span>
                  <h3 className="text-2xl font-bold tracking-tight">{s.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{s.body}</p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium">
                    {s.cta}
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ── 실증 밴드 ────────────────────────────────────── */}
        <Section className="border-t border-border">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Reveal>
                <span className="kicker text-brand">동봉 실증 분석</span>
              </Reveal>
              <RevealLines
                as="h2"
                text={"같은 식단인데\n원가는 출렁입니다"}
                className="display mt-4 block text-[clamp(1.75rem,4vw,3.25rem)]"
              />
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-xl leading-relaxed text-muted-foreground">
                  서울 소재 학교 실제 식단으로 구성한 표준 바스켓을 최근 24개월
                  경락 시세에 대입한 결과, 식단을 고정해도 시세만으로 농산 1식
                  원가가 최대 <b className="text-foreground">{swing.toFixed(0)}%</b>{" "}
                  변동했습니다. 급등 품목을 대체하면 영양 기준을 유지하며 1식당{" "}
                  <b className="text-foreground">{won(saving)}</b>의 절감 여지가
                  확인됩니다.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-8 flex gap-4">
                  <Button asChild className="rounded-full">
                    <Link href="/report">원가 리포트 열기</Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <Link href="/prices">시세 추이 보기</Link>
                  </Button>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.15}>
              <div className="rounded-3xl border border-border p-8">
                <div className="flex items-baseline justify-between">
                  <span className="kicker text-muted-foreground">농산 1식 원가</span>
                  <span className="display tnum text-2xl">{won(mealCost())}</span>
                </div>
                <div className="mt-6 text-brand">
                  <Sparkline data={weeklyCostSeries} width={480} height={120} className="w-full" strokeWidth={2.5} />
                </div>
                <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                  <span>최근 12주 추이</span>
                  <span className="tnum">최대 변동 {swing.toFixed(0)}%</span>
                </div>
              </div>
            </Reveal>
          </div>
        </Section>

        {/* ── 90초 둘러보기 ────────────────────────────────── */}
        <Section className="border-t border-border">
          <SectionHeader
            kicker="90초 둘러보기"
            title="90초로 핵심만"
            description={`가장 강한 증거는 ‘원가 리포트’입니다 — 급등 품목을 대체해 1식 ${won(saving)} 절감 여지를 먼저 확인하세요.`}
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {SCREENS.map((s, i) => {
              const isKey = s.href === "/report";
              return (
                <Link
                  key={s.href}
                  href={s.href}
                  data-cursor
                  className="group flex flex-col gap-1 bg-background p-8 transition hover:bg-secondary/40"
                >
                  <span className="kicker text-muted-foreground">{`0${i + 1}`}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-2 text-lg font-bold tracking-tight">
                    {s.label}
                    {isKey && (
                      <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[11px] font-semibold text-brand">
                        핵심 증거
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-muted-foreground">{s.desc}</span>
                  <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium">
                    열기 <span className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </Section>

        {/* ── Footer ───────────────────────────────────────── */}
        <footer className="border-t border-border px-6 py-16 lg:px-10">
          <div className="mx-auto flex max-w-[100rem] flex-col gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
              든든시세
            </span>
            <p className="text-sm text-muted-foreground">
              가락시장 시세로 학교급식 식단 원가를 미리 보는 서비스 · 2026년 혁신
              아이디어 공모전 프로토타입
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              분석 범위는 농산(청과) 한정 · 절감 여지는 채택률 미가정 참고치 ·
              현재 데이터는 프로토타입 시드(목업)
            </p>
            <div className="mt-3">
              <LimitsModal />
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
