"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Cursor } from "@/components/site/cursor";
import { PriceChart } from "@/components/site/price-chart";
import { DataBadge } from "@/components/site/provenance";
import {
  ingredients,
  months,
  heatwaveIdx,
  priceSeries,
  seriesStats,
  isSurge,
  pct,
  won,
  type Ingredient,
} from "@/lib/report-data";

/** 값 → 0..1 정규화(품목 자기 기준) */
function norm(v: number, min: number, max: number) {
  return max === min ? 0 : (v - min) / (max - min);
}

export default function PricesPage() {
  const [sel, setSel] = useState<Ingredient>(ingredients[0]);
  const series = useMemo(() => priceSeries(sel), [sel]);
  const stats = seriesStats(series);

  return (
    <>
      <Cursor />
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
            <Link href="/report" className="text-muted-foreground hover:text-foreground">원가 리포트</Link>
            <span className="font-medium">시세</span>
            <Link href="/admin" className="text-muted-foreground hover:text-foreground">관리자</Link>
          </nav>
        </div>
      </header>

      <main id="main" className="px-6 py-16 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[100rem]">
          <span className="kicker text-brand">가락시장 품목 시세</span>
          <h1 className="display mt-4 text-[clamp(2rem,5vw,3.75rem)] leading-tight">
            품목별 24개월 시세 추이
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            경락가(특 등급 우선) 월별 대표단가. 2025년 여름 폭염 구간을 음영으로 표시했습니다.
          </p>

          {/* ── 차트 + 품목 선택 ─────────────────── */}
          <div className="mt-12 grid gap-8 lg:grid-cols-[260px_1fr]">
            {/* 품목 목록 */}
            <div className="flex flex-col gap-2">
              {ingredients.map((ing) => {
                const active = ing.name === sel.name;
                const surge = isSurge(ing);
                return (
                  <button
                    key={ing.name}
                    data-cursor
                    onClick={() => setSel(ing)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                      active
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <span className="font-medium">{ing.name}</span>
                    <span
                      className={`tnum text-xs ${
                        active ? "text-background/70" : surge ? "text-red-600" : "text-muted-foreground"
                      }`}
                    >
                      {surge ? "+" : ""}
                      {pct(ing.price, ing.lastYear).toFixed(0)}%
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 큰 차트 */}
            <div className="rounded-3xl border border-border p-6 lg:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight">{sel.name}</h2>
                  <span className="text-sm text-muted-foreground">{sel.item}</span>
                </div>
                <div className="text-right">
                  <div className="display tnum text-3xl">{won(sel.price)}<span className="text-base text-muted-foreground">/kg</span></div>
                  <span className={`text-sm tnum ${isSurge(sel) ? "text-red-600" : "text-muted-foreground"}`}>
                    전년 동월 대비 {pct(sel.price, sel.lastYear) >= 0 ? "+" : ""}
                    {pct(sel.price, sel.lastYear).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="mt-6 text-brand">
                <PriceChart
                  data={series}
                  labels={months}
                  highlight={heatwaveIdx}
                  format={(n) => "₩" + n.toLocaleString("ko-KR")}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground">
                <span>최고 <b className="tnum text-foreground">{won(stats.max)}</b> ({months[stats.maxIdx]})</span>
                <span>최저 <b className="tnum text-foreground">{won(stats.min)}</b> ({months[stats.minIdx]})</span>
                <span>기간 변동폭 <b className="tnum text-foreground">{pct(stats.max, stats.min).toFixed(0)}%</b></span>
              </div>
            </div>
          </div>

          {/* ── 급등 히트맵 ──────────────────────── */}
          <div className="mt-20">
            <h2 className="text-xl font-bold tracking-tight">급등 히트맵</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              품목별 24개월 시세를 자기 기준으로 정규화 — 짙을수록 그 품목이 비쌌던 달.
            </p>
            <div className="mt-6 overflow-x-auto">
              <div className="min-w-[820px]">
                {/* 월 라벨 */}
                <div className="flex pl-20">
                  {months.map((m, i) => (
                    <div
                      key={m}
                      className={`flex-1 text-center text-[10px] ${
                        heatwaveIdx.includes(i) ? "font-bold text-red-600" : "text-muted-foreground"
                      }`}
                    >
                      {i % 3 === 0 ? m : ""}
                    </div>
                  ))}
                </div>
                {/* 행 */}
                {ingredients.map((ing) => {
                  const s = priceSeries(ing);
                  const st = seriesStats(s);
                  return (
                    <div key={ing.name} className="flex items-center">
                      <div className="w-20 shrink-0 py-1 pr-2 text-right text-sm font-medium">{ing.name}</div>
                      <div className="flex flex-1 gap-0.5 py-0.5">
                        {s.map((v, i) => {
                          const t = norm(v, st.min, st.max);
                          return (
                            <div
                              key={i}
                              title={`${ing.name} ${months[i]} · ${won(v)}/kg`}
                              className="h-6 flex-1 rounded-[3px]"
                              style={{
                                backgroundColor: `rgba(220,38,38,${0.08 + t * 0.82})`,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-12 text-xs leading-relaxed text-muted-foreground">
            ※ 프로토타입 목업 데이터(결정론적 생성). 실측 시 가락 경락 24개월 수집 테이블로 교체하면
            동일 화면이 실데이터로 동작합니다. 상세 방법론은 별첨 분석 보고서(백테스트 설계서) 참조.
          </p>
        </div>
      </main>
    </>
  );
}
