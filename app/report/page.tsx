import Link from "next/link";
import type { Metadata } from "next";
import { Reveal, RevealLines } from "@/components/site/reveal";
import { Sparkline } from "@/components/site/sparkline";
import { Cursor } from "@/components/site/cursor";
import { DataBadge } from "@/components/site/provenance";
import { LimitsModal } from "@/components/site/limits-modal";
import {
  meal,
  ingredients,
  outOfScope,
  weeklyCostSeries,
  contribution,
  mealCost,
  mealCostPrevWeek,
  mealCostLastYear,
  maxSwingPct,
  isSurge,
  substitutions,
  subTarget,
  subSaving,
  substitutionSaving,
  pct,
  won,
} from "@/lib/report-data";

export const metadata: Metadata = {
  title: "식단 원가 리포트",
  description:
    "표준 식단의 농산(청과) 1인 원가를 가락시장 경락 시세로 산출하고, 급등 품목 경보와 대체 식재료를 추천합니다.",
};

/** +/− 부호를 붙인 변동률 뱃지 */
function DeltaBadge({ value, invert = false }: { value: number; invert?: boolean }) {
  const up = value >= 0;
  // 원가는 오르면(빨강) 나쁨, 내리면(초록) 좋음. invert=true면 반대(절감 강조).
  const good = invert ? up : !up;
  const cls = good
    ? "bg-emerald-50 text-emerald-700"
    : "bg-red-50 text-red-600";
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tnum ${cls}`}
    >
      {up ? "▲" : "▼"} {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export default function ReportPage() {
  const cost = mealCost();
  const prev = mealCostPrevWeek();
  const year = mealCostLastYear();
  const swing = maxSwingPct();
  const saving = substitutionSaving();
  const surges = ingredients.filter(isSurge);

  return (
    <>
      <Cursor />
      {/* ── 상단 네비 ─────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-[100rem] items-center justify-between px-6 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
              든든시세
            </Link>
            <DataBadge className="hidden md:inline-flex" />
          </div>
          <nav className="flex items-center gap-3 text-xs sm:gap-4 sm:text-sm">
            <Link href="/select" className="text-muted-foreground hover:text-foreground">식단</Link>
            <span className="font-medium">원가 리포트</span>
            <Link href="/prices" className="text-muted-foreground hover:text-foreground">시세</Link>
            <Link href="/admin" className="text-muted-foreground hover:text-foreground">관리자</Link>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* ── 식단 헤더 ───────────────────────────── */}
        <section className="px-6 pt-16 lg:px-10 lg:pt-24">
          <div className="mx-auto max-w-[100rem]">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-border px-3 py-1 text-sm">
                  {meal.school}
                </span>
                <span className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
                  {meal.week}
                </span>
                <span className="kicker text-brand">농산(청과) 기준</span>
              </div>
            </Reveal>
            <RevealLines
              as="h1"
              text={"이번 주 식단의\n1인 원가를 미리 봅니다"}
              className="display mt-6 block text-[clamp(2rem,5vw,4rem)] leading-[1.0]"
              delay={0.05}
            />
          </div>
        </section>

        {/* ── 히어로 원가 블록 ─────────────────────── */}
        <section className="px-6 py-14 lg:px-10">
          <div className="mx-auto grid max-w-[100rem] gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-3">
            {/* 메인 숫자 */}
            <Reveal className="md:col-span-2">
              <div className="flex h-full flex-col justify-between gap-8 bg-background p-8 lg:p-12">
                <div>
                  <span className="kicker text-muted-foreground">
                    농산 1식 원가 · {meal.date}
                  </span>
                  <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-2">
                    <span className="display tnum leading-none text-[clamp(3.5rem,9vw,7rem)]">
                      {won(cost)}
                    </span>
                    <div className="mb-3 flex flex-col gap-1">
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        전주 대비 <DeltaBadge value={pct(cost, prev)} />
                      </span>
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        전년 동월 <DeltaBadge value={pct(cost, year)} />
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    ※ 축·수산·가공(돈육·된장·기장 등)은 가락 청과 데이터 밖으로 별도 집계.
                  </p>
                </div>
                <div className="text-brand">
                  <Sparkline data={weeklyCostSeries} width={520} height={72} className="w-full" />
                  <span className="mt-2 block text-xs text-muted-foreground">
                    최근 12주 농산 1식 원가 추이
                  </span>
                </div>
              </div>
            </Reveal>

            {/* ■1 최대 변동 */}
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col justify-center gap-2 bg-background p-8 lg:p-12">
                <span className="kicker text-muted-foreground">기간 중 최대 변동</span>
                <span className="display tnum leading-none text-[clamp(2.5rem,6vw,4rem)] text-red-600">
                  {swing.toFixed(1)}%
                </span>
                <p className="text-sm text-muted-foreground">
                  최저주 대비 최고주 상승폭. 같은 식단이라도 시세만으로 원가가 이만큼 출렁입니다.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 오늘의 식단 구성 ─────────────────────── */}
        <section className="px-6 py-4 lg:px-10">
          <div className="mx-auto max-w-[100rem]">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3">
                <span className="kicker text-muted-foreground mr-2">표준 식단 1식</span>
                {meal.menu.map((m) => (
                  <span
                    key={m.role}
                    className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm"
                  >
                    <span className="text-muted-foreground">{m.role}</span>
                    <span className="font-medium">{m.name}</span>
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 급등 경보 ────────────────────────────── */}
        {surges.length > 0 && (
          <section className="px-6 py-10 lg:px-10">
            <div className="mx-auto max-w-[100rem]">
              <Reveal>
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 lg:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
                      ⚠ 급등 경보
                    </span>
                    <span className="text-sm text-red-700">
                      전년 동월 대비 +30% 이상 오른 품목 {surges.length}건
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4">
                    {surges.map((s) => (
                      <div key={s.name} className="flex items-baseline gap-2">
                        <span className="font-semibold">{s.name}</span>
                        <span className="tnum text-red-600">
                          +{pct(s.price, s.lastYear).toFixed(0)}%
                        </span>
                        <span className="text-sm text-muted-foreground tnum">
                          {won(s.lastYear)} → {won(s.price)}/kg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* ── 식재료별 시세 표 ─────────────────────── */}
        <section className="px-6 py-10 lg:px-10">
          <div className="mx-auto max-w-[100rem]">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">식재료별 시세 · 원가 기여</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                제공량 × 주간단가 ÷ (1 − 폐기율). 주간단가는 가락 경락가(특 등급 우선) 가중평균.
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="mt-6 overflow-x-auto rounded-2xl border border-border">
                <table className="w-full min-w-[720px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border bg-secondary/60 text-left text-muted-foreground">
                      <th className="px-5 py-3 font-medium">식재료</th>
                      <th className="px-5 py-3 font-medium">가락 품목</th>
                      <th className="px-5 py-3 text-right font-medium">제공량</th>
                      <th className="px-5 py-3 text-right font-medium">주간단가</th>
                      <th className="px-5 py-3 text-right font-medium">전주비</th>
                      <th className="px-5 py-3 text-right font-medium">원가 기여</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingredients.map((ing) => {
                      const surge = isSurge(ing);
                      return (
                        <tr
                          key={ing.name}
                          className={`border-b border-border last:border-0 ${surge ? "bg-red-50/50" : ""}`}
                        >
                          <td className="px-5 py-3">
                            <span className="font-medium">{ing.name}</span>
                            {ing.locked && (
                              <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">
                                잠금
                              </span>
                            )}
                            <span className="block text-xs text-muted-foreground">{ing.usedIn}</span>
                          </td>
                          <td className="px-5 py-3 text-muted-foreground">{ing.item}</td>
                          <td className="px-5 py-3 text-right tnum">{ing.grams}g</td>
                          <td className="px-5 py-3 text-right tnum">{won(ing.price)}/kg</td>
                          <td className="px-5 py-3 text-right">
                            <DeltaBadge value={pct(ing.price, ing.prevWeek)} />
                          </td>
                          <td className="px-5 py-3 text-right font-semibold tnum">
                            {won(contribution(ing))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-secondary/60">
                      <td className="px-5 py-3 font-semibold" colSpan={5}>
                        농산 1식 원가 합계
                      </td>
                      <td className="px-5 py-3 text-right text-lg font-bold tnum">{won(cost)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-3 text-xs text-muted-foreground">
                스코프 외(가락 청과 데이터 밖): {outOfScope.join(" · ")} — 억지 포함하지 않고 별도 집계합니다.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── 대체 추천 ────────────────────────────── */}
        <section className="px-6 py-10 lg:px-10">
          <div className="mx-auto max-w-[100rem]">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="kicker text-brand">대체 추천</span>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight">
                    급등 품목을 바꾸면 얼마나 아낄까
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    잠금 재료(배추·감자)는 제외 · 영양·용도 유사 후보만 제안 · 채택률 미가정
                  </p>
                </div>
                <div className="text-right">
                  <span className="kicker text-muted-foreground">1식당 총 절감 여지</span>
                  <div className="flex items-center justify-end gap-2">
                    <span className="display tnum text-4xl text-emerald-600">{won(saving)}</span>
                    <DeltaBadge value={-pct(saving, cost)} invert />
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {substitutions.map((sub) => {
                  const ing = subTarget(sub);
                  return (
                    <div
                      key={sub.from}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-border p-6"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{sub.from}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-semibold text-brand">{sub.to}</span>
                          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
                            {sub.group}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">{sub.reason}</p>
                        <p className="mt-2 text-sm tnum text-muted-foreground">
                          <span className="line-through">{won(ing.price)}</span> →{" "}
                          <span className="text-foreground">{won(sub.toPrice)}</span>/kg
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="block text-xs text-muted-foreground">절감</span>
                        <span className="display tnum text-2xl text-emerald-600">
                          {won(subSaving(sub))}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── 방법론 각주 ──────────────────────────── */}
        <footer className="border-t border-border px-6 py-12 lg:px-10">
          <div className="mx-auto max-w-[100rem] text-xs leading-relaxed text-muted-foreground">
            <p>
              데이터: 가락시장 경락 시세(공사 공공데이터, 특 등급 우선 거래량 가중평균) ·
              폐기율은 국가표준식품성분표 · 제공량은 학교급식 표준 조리법 계열.
              분석 범위는 농산(청과)으로 한정하며 축·수산·가공은 스코프 외로 별도 표기합니다.
            </p>
            <p className="mt-2">
              ※ 현재 화면은 프로토타입 시드(목업) 데이터입니다. 실제 백테스트 산출 테이블로
              교체하면 동일 화면이 실측치로 동작합니다. 상세 방법론은 별첨 분석 보고서 참조.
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
