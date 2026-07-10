/**
 * 출처·규모 마이크로카피 — 화면의 핵심 숫자가 "스스로 답하게" 만드는 장치.
 * 별첨 분석 보고서의 근거(149만 건 실측·특등급 가중평균·기간)를 화면 안으로 끌어온다.
 * 문자열은 여기 한 곳에서만 정의(DRY) — 제안서·명세서와 표기 일치.
 */

export const PROV_SCALE = "실측 149만 건 기반";
export const PROV_SOURCE = "가락시장 경락 · 특(1등) 거래량 가중평균 · 2024.07–2026.06";

/** 헤더용 데이터 배지 — 근거 규모를 상시 노출(목업 시드를 숨기지 않되 실측 규모를 함께 보임). */
export function DataBadge({ className = "" }: { className?: string }) {
  return (
    <span
      title={PROV_SOURCE}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-secondary/60 px-2.5 py-1 text-[11px] font-medium text-muted-foreground ${className}`}
    >
      <span aria-hidden className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
      {PROV_SCALE}
    </span>
  );
}

/** 숫자 블록 아래 출처 캡션 — 산식·표본·기간을 한 줄로. */
export function SourceNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-[11px] leading-relaxed text-muted-foreground ${className}`}>
      <span aria-hidden className="mr-1">ⓘ</span>
      {PROV_SOURCE}
    </p>
  );
}
