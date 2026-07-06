import Link from "next/link";
import { Section, SectionHeader } from "@/components/site/section";
import { Reveal, RevealLines } from "@/components/site/reveal";
import { Magnetic } from "@/components/site/magnetic";
import { Cursor } from "@/components/site/cursor";
import { Button } from "@/components/ui/button";

/**
 * 든든시세 — 시작 페이지(스캐폴드).
 * 모두솔 홈페이지에서 가져온 디자인 시스템(토큰·타이포·인터랙션)만 재사용하고,
 * 콘텐츠는 든든시세 기획으로 새로 채운다. 실제 서비스 화면(식단 입력·시세 조회·
 * 원가 산출·대체 추천)은 이 뼈대 위에서 구현.
 */
const FEATURES = [
  {
    kicker: "01 · 식단 연동",
    title: "NEIS 급식식단 자동 로드",
    body: "학교 검색만으로 실제 식단을 불러오고, 직접 입력도 병행합니다.",
  },
  {
    kicker: "02 · 시세 매핑",
    title: "메뉴 → 식재료 → 가락 품목",
    body: "AI가 메뉴를 식재료로 분해하고 가락시장 품목코드에 자동 매핑합니다.",
  },
  {
    kicker: "03 · 원가 산출",
    title: "식단 1인 원가와 변동률",
    body: "경락 시세로 1인 원가를 계산하고 전월·전년 동기 대비 변동을 보여줍니다.",
  },
  {
    kicker: "04 · 대체 추천",
    title: "급등 품목 경보 + 대체 식재료",
    body: "가격이 급등한 품목에 영양·용도가 유사한 대체 후보를 추천합니다.",
  },
];

export default function Home() {
  return (
    <>
      <Cursor />
      <main id="main">
        {/* ── Hero ─────────────────────────────────────────── */}
        <Section className="min-h-[88vh] flex flex-col justify-center">
          <Reveal>
            <span className="kicker text-brand">
              가락시장 시세 × 학교급식
            </span>
          </Reveal>
          <RevealLines
            as="h1"
            text={"가락시장 시세로\n식단 원가를 미리 봅니다"}
            className="display mt-6 block text-[clamp(2.5rem,7vw,6rem)] leading-[0.95]"
            delay={0.05}
          />
          <Reveal delay={0.2}>
            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              든든시세는 가락시장 경락 데이터를 학교급식 현장의 언어인 ‘식단
              1인 원가’로 번역하는 웹 서비스입니다. 영양(교)사가 식단을 입력하면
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
              <Button variant="ghost" size="lg" className="rounded-full">
                서비스 소개
              </Button>
            </div>
          </Reveal>
        </Section>

        {/* ── Features ─────────────────────────────────────── */}
        <Section className="border-t border-border">
          <SectionHeader
            kicker="Service"
            title={"발주 이전 단계의\n원가 의사결정 도구"}
            description="기존 조달·수발주 시스템을 대체하지 않고, 그 앞단의 원가 판단을 돕습니다."
          />
          <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <div className="flex h-full flex-col gap-3 bg-background p-8 lg:p-10">
                  <span className="kicker text-brand">{f.kicker}</span>
                  <h3 className="text-xl font-bold tracking-tight">
                    {f.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {f.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ── Footer ───────────────────────────────────────── */}
        <footer className="border-t border-border px-6 py-16 lg:px-10">
          <div className="mx-auto flex max-w-[100rem] flex-col gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span
                aria-hidden
                className="inline-block h-2.5 w-2.5 rounded-full bg-brand"
              />
              든든시세
            </span>
            <p className="text-sm text-muted-foreground">
              2026년 혁신 아이디어 공모전 · 프로토타입 · 디자인 스캐폴드
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
