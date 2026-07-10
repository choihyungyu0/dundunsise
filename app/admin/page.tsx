import Link from "next/link";
import type { Metadata } from "next";
import { Reveal } from "@/components/site/reveal";
import { Sparkline } from "@/components/site/sparkline";
import { DataBadge } from "@/components/site/provenance";
import {
  ingredients,
  weeklyCostSeries,
  mealCost,
  mealCostPrevWeek,
  basketShare,
  pressureIndex,
  isSurge,
  schoolMealCost,
  substitutionSaving,
  CENTER,
  pct,
  won,
  type School,
} from "@/lib/report-data";

export const metadata: Metadata = {
  title: "관리자 · 수요-시세 모니터링",
  description: "센터·공사용 급식 수요-시세 모니터링 대시보드.",
};

const levels: School["level"][] = ["초", "중", "고"];
const districts: School["district"][] = ["강남", "강북"];

function Kpi({ label, value, sub }: { label: string; value: string; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 bg-background p-6">
      <span className="kicker text-muted-foreground">{label}</span>
      <span className="display tnum text-3xl lg:text-4xl">{value}</span>
      {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
    </div>
  );
}

export default function AdminPage() {
  const cost = mealCost();
  const prev = mealCostPrevWeek();
  const surges = ingredients.filter(isSurge);
  const saving = substitutionSaving();

  const ranked = [...ingredients].sort((a, b) => pressureIndex(b) - pressureIndex(a));
  const maxPressure = Math.max(...ingredients.map(pressureIndex));

  const costCells = schoolMealCost;
  const allCosts = districts.flatMap((d) => levels.map((l) => costCells(l, d)));
  const cMin = Math.min(...allCosts);
  const cMax = Math.max(...allCosts);

  return (
    <>
      {/* 관리자 전용 상단바(연출 없음 — preloader가 /admin 스킵) */}
      <header className="border-b border-border bg-foreground text-background">
        <div className="mx-auto flex max-w-[100rem] items-center justify-between px-6 py-3 lg:px-10">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
            든든시세 <span className="font-normal text-background/60">· 관리자</span>
          </span>
          <nav className="flex items-center gap-3 text-xs sm:gap-4 sm:text-sm text-background/70">
            <Link href="/report" className="hover:text-background">원가 리포트</Link>
            <Link href="/prices" className="hover:text-background">시세</Link>
            <span className="font-medium text-background">모니터링</span>
          </nav>
        </div>
      </header>

      <main id="main" className="px-6 py-12 lg:px-10">
        <div className="mx-auto max-w-[100rem]">
          <span className="kicker text-brand">서울친환경유통센터 · 수요-시세 모니터링</span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight lg:text-4xl">
            급식 원가 압력 대시보드
          </h1>
          <p className="mt-2 text-muted-foreground">
            소관 급식시설의 표준 식단 원가와 품목 시세를 한 화면에서 감시합니다. (프로토타입 목업)
          </p>
          <div className="mt-3">
            <DataBadge />
          </div>

          {/* ── KPI ─────────────────────────────── */}
          <Reveal>
            <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              <Kpi
                label="관리 급식시설"
                value={CENTER.facilities.toLocaleString("ko-KR")}
                sub={`이용 학교 ${CENTER.schools.toLocaleString("ko-KR")}개 · 일 ${CENTER.dailyTons}톤`}
              />
              <Kpi
                label="이번 주 급등 품목"
                value={`${surges.length}건`}
                sub={<span className="text-red-600">전년비 +30% 이상</span>}
              />
              <div className="flex flex-col gap-1 bg-background p-6">
                <span className="kicker text-muted-foreground">평균 농산 1식 원가</span>
                <span className="display tnum text-3xl lg:text-4xl">{won(cost)}</span>
                <span className={`text-sm tnum ${cost >= prev ? "text-red-600" : "text-emerald-600"}`}>
                  전주 대비 {pct(cost, prev) >= 0 ? "+" : ""}{pct(cost, prev).toFixed(1)}%
                </span>
                <div className="mt-1 text-brand">
                  <Sparkline data={weeklyCostSeries} width={200} height={36} className="w-full" />
                </div>
              </div>
              <Kpi
                label="대체 적용 시 절감 여지"
                value={`${won(saving)}`}
                sub="1식 기준 · 채택률 미가정(참고치)"
              />
            </div>
          </Reveal>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            {/* ── 원가압력 순위 ─────────────────── */}
            <Reveal>
              <div className="rounded-2xl border border-border p-6 lg:p-8">
                <h2 className="text-lg font-bold tracking-tight">원가압력 순위</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  취급 비중 × 전년비 — “많이 쓰는데 많이 오른” 품목이 위로.
                </p>
                <div className="mt-5 flex flex-col gap-3">
                  {ranked.map((ing) => {
                    const p = pressureIndex(ing);
                    const w = Math.max(2, (p / maxPressure) * 100);
                    const surge = isSurge(ing);
                    return (
                      <div key={ing.name} className="flex items-center gap-4">
                        <span className="w-16 shrink-0 text-sm font-medium">{ing.name}</span>
                        <div className="h-6 flex-1 overflow-hidden rounded-full bg-secondary">
                          <div
                            className={`h-full rounded-full ${surge ? "bg-red-500" : "bg-foreground/70"}`}
                            style={{ width: `${w}%` }}
                          />
                        </div>
                        <span className="w-14 shrink-0 text-right text-xs text-muted-foreground tnum">
                          {(basketShare(ing) * 100).toFixed(0)}% 취급
                        </span>
                        <span
                          className={`w-12 shrink-0 text-right text-sm tnum ${surge ? "text-red-600 font-semibold" : "text-muted-foreground"}`}
                        >
                          {pct(ing.price, ing.lastYear) >= 0 ? "+" : ""}
                          {pct(ing.price, ing.lastYear).toFixed(0)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            {/* ── 지역·학교급 원가 분포 ─────────── */}
            <Reveal delay={0.05}>
              <div className="rounded-2xl border border-border p-6 lg:p-8">
                <h2 className="text-lg font-bold tracking-tight">지역·학교급 원가 분포</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  농산 1식 원가(짙을수록 높음). 제공량 차이로 학교급별 편차 발생.
                </p>
                <div className="mt-5">
                  <div className="grid grid-cols-[3rem_repeat(3,1fr)] gap-2 text-center text-xs text-muted-foreground">
                    <span />
                    {levels.map((l) => (
                      <span key={l} className="font-medium">{l}</span>
                    ))}
                  </div>
                  {districts.map((d) => (
                    <div key={d} className="mt-2 grid grid-cols-[3rem_repeat(3,1fr)] items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">{d}</span>
                      {levels.map((l) => {
                        const c = costCells(l, d);
                        const t = (c - cMin) / (cMax - cMin || 1);
                        const dark = t > 0.6;
                        return (
                          <div
                            key={l}
                            className="flex h-16 flex-col items-center justify-center rounded-xl tnum text-sm font-semibold"
                            style={{
                              backgroundColor: `rgba(37,99,235,${0.08 + t * 0.72})`,
                              color: dark ? "#fff" : "var(--foreground)",
                            }}
                          >
                            {won(c)}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* ── 급등 품목 상세 ───────────────────── */}
          <Reveal>
            <div className="mt-8 rounded-2xl border border-border p-6 lg:p-8">
              <h2 className="text-lg font-bold tracking-tight">급등 품목 · 대체 대응 현황</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-medium">품목</th>
                      <th className="py-2 pr-4 text-right font-medium">현재단가</th>
                      <th className="py-2 pr-4 text-right font-medium">전년비</th>
                      <th className="py-2 pr-4 text-right font-medium">취급비중</th>
                      <th className="py-2 pr-4 font-medium">대체 가능</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map((ing) => {
                      const surge = isSurge(ing);
                      return (
                        <tr key={ing.name} className="border-b border-border last:border-0">
                          <td className="py-2 pr-4 font-medium">
                            {ing.name}
                            {ing.locked && (
                              <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">잠금</span>
                            )}
                          </td>
                          <td className="py-2 pr-4 text-right tnum">{won(ing.price)}/kg</td>
                          <td className={`py-2 pr-4 text-right tnum ${surge ? "text-red-600 font-semibold" : "text-muted-foreground"}`}>
                            {pct(ing.price, ing.lastYear) >= 0 ? "+" : ""}{pct(ing.price, ing.lastYear).toFixed(0)}%
                          </td>
                          <td className="py-2 pr-4 text-right tnum text-muted-foreground">{(basketShare(ing) * 100).toFixed(0)}%</td>
                          <td className="py-2 pr-4">
                            {ing.locked ? (
                              <span className="text-muted-foreground">핵심재료 — 대체 불가</span>
                            ) : surge ? (
                              <span className="text-emerald-600">대체 후보 있음</span>
                            ) : (
                              <span className="text-muted-foreground">해당 없음</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
            ※ 프로토타입 목업. 실제로는 센터 수발주 실적과 가락 경락 시세를 결합해 집계합니다.
            절감 여지는 채택률을 가정하지 않은 참고치이며, 분석 범위는 농산(청과)으로 한정합니다.
          </p>
        </div>
      </main>
    </>
  );
}
