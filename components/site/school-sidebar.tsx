"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  CircleArrowUp,
  CircleHelp,
  FileChartColumn,
  ChartLine,
  Sprout,
  Table2,
} from "lucide-react";

/**
 * 학교 사용자 좌측 사이드바 (원가 분석·시세 추이·대체 추천 공통).
 * 시안: 흰 카드 — 학교 정보 + 메뉴 5개 + 사용 가이드 카드.
 */
const MENU = [
  { href: "/report", label: "원가 분석", Icon: FileChartColumn },
  { href: "/prices", label: "시세 추이", Icon: ChartLine },
  { href: "/substitute#surge", label: "급등 품목", Icon: CircleArrowUp },
  { href: "/substitute", label: "대체 추천", Icon: Sprout },
  { href: "/select", label: "식단 관리", Icon: Table2 },
];

export function SchoolSidebar({
  active,
  changeButton = false,
  guide = "든든시세 사용법을 확인해보세요.",
}: {
  /** 활성 메뉴 label (pathname 매칭이 애매한 급등/대체 구분용) */
  active: string;
  /** 학교 변경 버튼 노출 (시세 추이·대체 추천 시안) */
  changeButton?: boolean;
  guide?: string;
}) {
  const pathname = usePathname();
  void pathname;

  return (
    <aside className="card-soft flex w-full flex-col gap-1 p-5 lg:w-60 lg:shrink-0 xl:w-64">
      {/* 학교 정보 */}
      <div className="pb-2">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="size-7 text-brand" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
            <path d="M12 3v3M12 3h3M9 10.5 12 8l3 2.5M4 21V13a1 1 0 0 1 1-1h2v9M20 21V13a1 1 0 0 0-1-1h-2v9M7 12V9.8L12 6l5 3.8V12M4 21h16M10 21v-3h4v3" />
          </svg>
          <span className="text-lg font-bold">서울중학교</span>
          <span className="rounded-full bg-tint-strong px-2 py-0.5 text-[11px] font-semibold text-brand">
            중학교
          </span>
        </div>
        <ul className="mt-2.5 space-y-1 text-[0.8rem] text-muted-foreground">
          <li className="flex gap-1.5">
            <span aria-hidden className="mt-[7px] size-[3px] shrink-0 rounded-full bg-muted-foreground/60" />
            서울특별시 강남구 개포로 123
          </li>
          <li className="flex gap-1.5">
            <span aria-hidden className="mt-[7px] size-[3px] shrink-0 rounded-full bg-muted-foreground/60" />
            급식인원 842명
          </li>
        </ul>
        {changeButton && (
          <Link
            href="/select"
            className="mt-3 block rounded-lg border border-border bg-white py-2 text-center text-sm font-medium transition hover:border-brand/40 hover:text-brand"
          >
            학교 변경
          </Link>
        )}
      </div>

      <hr className="border-border" />

      {/* 메뉴 */}
      <nav className="mt-2 flex flex-col gap-1" aria-label="분석 메뉴">
        {MENU.map(({ href, label, Icon }) => {
          const isActive = label === active;
          return (
            <Link
              key={label}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[0.95rem] transition ${
                isActive
                  ? "bg-tint font-bold text-brand"
                  : "font-medium text-foreground/75 hover:bg-muted hover:text-brand"
              }`}
            >
              <Icon className="size-[18px]" strokeWidth={isActive ? 2.2 : 1.8} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* 사용 가이드 */}
      <div className="mt-4 rounded-xl border border-border bg-white p-4">
        <div className="flex items-center gap-2">
          <CircleHelp className="size-4.5 text-foreground/60" aria-hidden />
          <span className="text-sm font-bold">사용 가이드</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-[0.8rem] leading-snug text-muted-foreground">{guide}</p>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </div>
      </div>
    </aside>
  );
}
