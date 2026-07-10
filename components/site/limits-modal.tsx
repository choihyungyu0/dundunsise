"use client";

import { useState, useEffect } from "react";
import { PROV_SOURCE } from "./provenance";

/**
 * F-GDE-03 한계 안내 — 기능명세에서 '설계'였던 항목을 화면에 이식(설계→구현).
 * 새 화면이 아니라 푸터 링크가 여는 모달 1개. 정직성 서사를 화면 안에 상주시킨다.
 * 내용은 제안서·명세서의 한계 문구와 동일 표기.
 */

const LIMITS: { title: string; body: string }[] = [
  {
    title: "분석 범위는 농산(청과) 한정",
    body: "축·수산·가공(돈육·된장 등)은 가락 청과 경매 데이터 밖으로, 원가에 포함하지 않고 별도 표기합니다. 청과가 계절 변동의 최대 요인이라 우선 대상으로 삼았습니다.",
  },
  {
    title: "절감액은 채택률 미가정 ‘여지’",
    body: "대체 추천의 절감액은 급등 품목을 전부 대체했다고 가정한 상한 참고치입니다. 실제 채택률은 현장 판단에 달려 있어 총 절감액은 채택률에 비례합니다.",
  },
  {
    title: "대표가 = 특(1등) 거래량 가중평균",
    body: "품목·품종별 경락가를 특등급 우선 거래량 가중평균으로 대표가를 산출하고, ±3×IQR 윈저라이징으로 단위 혼입 이상치를 방어합니다(예: 대파 26,325→1,285).",
  },
  {
    title: "제공량·바스켓은 영양(교)사 검수 전제",
    body: "1인 제공량·폐기율은 표준 조리 기준 계열값이며, 정식 도입 시 영양(교)사 검수로 확정합니다.",
  },
  {
    title: "현재 화면은 프로토타입 시드(목업)",
    body: "화면 수치는 데모용 결정론적 시드입니다. 실제 백테스트 산출 테이블로 교체하면 동일 화면이 실측치로 동작합니다(분석·서비스 단일 파이프라인).",
  },
];

export function LimitsModal({ label = "이용 한계·방법론" }: { label?: string }) {
  const [open, setOpen] = useState(false);

  // ESC로 닫기 + 열렸을 때 배경 스크롤 잠금
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        data-cursor
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground underline decoration-dotted underline-offset-4 transition hover:text-foreground"
      >
        <span aria-hidden>ⓘ</span> {label}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="이용 한계·방법론"
          className="fixed inset-0 z-[160] flex items-end justify-center bg-foreground/40 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="kicker text-brand">데이터 · 방법론 · 한계</span>
                <h2 className="mt-1 text-xl font-bold tracking-tight">
                  이 서비스가 답하는 것과 답하지 않는 것
                </h2>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setOpen(false)}
                className="shrink-0 rounded-full p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <dl className="mt-5 flex flex-col divide-y divide-border">
              {LIMITS.map((l) => (
                <div key={l.title} className="py-3">
                  <dt className="text-sm font-semibold">{l.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {l.body}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 border-t border-border pt-4 text-[11px] leading-relaxed text-muted-foreground">
              {PROV_SOURCE} · 상세는 별첨 분석 보고서(백테스트 설계서) 참조.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
