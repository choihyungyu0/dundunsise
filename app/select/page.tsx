"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Cursor } from "@/components/site/cursor";
import { Button } from "@/components/ui/button";
import { schools, weeks, meal, type School } from "@/lib/report-data";

/**
 * 학교 검색 → 식단 불러오기 (서비스 입구).
 * 제안서 3-2 ① "NEIS 급식식단 공개 데이터 연동 — 학교 검색만으로 실제 식단 자동 로드".
 * 프로토타입: 목업 학교/식단. 실제로는 NEIS 교육정보 개방포털 API로 대체.
 */
export default function SelectPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<School | null>(null);
  const [week, setWeek] = useState(weeks[1]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return schools;
    return schools.filter(
      (s) => s.name.includes(q) || s.district.includes(q) || s.level.includes(q)
    );
  }, [query]);

  return (
    <>
      <Cursor />
      {/* 상단 네비 */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-[100rem] items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-brand" />
            든든시세
          </Link>
          <span className="kicker hidden text-muted-foreground sm:block">
            식단 불러오기 · 프로토타입
          </span>
        </div>
      </header>

      <main id="main" className="px-6 py-16 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-[100rem]">
          <span className="kicker text-brand">NEIS 급식식단 연동</span>
          <h1 className="display mt-4 text-[clamp(2rem,5vw,3.75rem)] leading-tight">
            학교를 검색하면
            <br />
            식단이 바로 뜹니다
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            학교 이름만 검색하면 NEIS 급식식단 공개 데이터에서 실제 식단을 불러옵니다.
            직접 입력도 병행할 수 있어요. (프로토타입: 서울 소재 6개교 목업)
          </p>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            {/* ── 좌: 검색 + 학교 목록 ─────────────── */}
            <div>
              <label className="relative block">
                <span className="sr-only">학교 검색</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="학교 이름·지역 검색 (예: 대치, 강북, 중)"
                  className="w-full rounded-full border border-input bg-background px-6 py-4 text-base outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                />
              </label>

              <div className="mt-5 flex flex-col gap-2">
                {results.map((s) => {
                  const active = selected?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      data-cursor
                      onClick={() => setSelected(s)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition ${
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background hover:border-foreground/40"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-semibold">{s.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs ${
                            active ? "bg-background/20" : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {s.district} · {s.level}
                        </span>
                      </span>
                      <span
                        className={`tnum text-xs ${
                          active ? "text-background/70" : "text-muted-foreground"
                        }`}
                      >
                        {s.neis}
                      </span>
                    </button>
                  );
                })}
                {results.length === 0 && (
                  <p className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-sm text-muted-foreground">
                    검색 결과가 없습니다. 직접 입력으로 식단을 구성할 수 있어요.
                  </p>
                )}
              </div>
            </div>

            {/* ── 우: 불러온 식단 미리보기 ──────────── */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <AnimatePresence mode="wait">
                {selected ? (
                  <motion.div
                    key={selected.id + week}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-3xl border border-border p-8 lg:p-10"
                  >
                    <div className="flex items-center justify-between">
                      <span className="kicker text-muted-foreground">불러온 식단</span>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        NEIS 로드 완료
                      </span>
                    </div>
                    <h2 className="mt-3 text-2xl font-bold tracking-tight">{selected.name}</h2>

                    {/* 주차 선택 */}
                    <div className="mt-5 flex flex-wrap gap-2">
                      {weeks.map((w) => (
                        <button
                          key={w}
                          data-cursor
                          onClick={() => setWeek(w)}
                          className={`rounded-full border px-3 py-1.5 text-sm transition ${
                            week === w
                              ? "border-foreground bg-foreground text-background"
                              : "border-border text-muted-foreground hover:border-foreground/40"
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>

                    {/* 식단 구성 */}
                    <div className="mt-6 flex flex-col divide-y divide-border rounded-2xl border border-border">
                      {meal.menu.map((m) => (
                        <div key={m.role} className="flex items-center gap-4 px-5 py-3">
                          <span className="w-12 shrink-0 text-sm text-muted-foreground">
                            {m.role}
                          </span>
                          <span className="font-medium">{m.name}</span>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-xs text-muted-foreground">
                      {week} · 표준 4주 로테이션 식단 기준. 메뉴를 눌러 직접 수정할 수도 있습니다(추후).
                    </p>

                    <Button asChild size="lg" className="mt-6 w-full rounded-full">
                      <Link href="/report">이 식단 원가 분석하기 →</Link>
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex h-full min-h-[20rem] flex-col items-center justify-center rounded-3xl border border-dashed border-border p-10 text-center"
                  >
                    <span className="text-4xl">🍚</span>
                    <p className="mt-4 max-w-xs text-muted-foreground">
                      왼쪽에서 학교를 선택하면 해당 학교의 급식 식단을 불러옵니다.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
