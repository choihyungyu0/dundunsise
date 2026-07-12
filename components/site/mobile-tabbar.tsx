"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  ChartLine,
  House,
  Sprout,
  UserRound,
} from "lucide-react";

/**
 * 모바일 하단 탭바 (시안 p50) — lg 미만에서만 노출.
 * 서비스 소개 · 원가 분석 · 시세 추이 · 대체 추천 · 관리자
 */
const TABS = [
  { href: "/", label: "서비스 소개", Icon: House },
  { href: "/report", label: "원가 분석", Icon: Calculator },
  { href: "/prices", label: "시세 추이", Icon: ChartLine },
  { href: "/substitute", label: "대체 추천", Icon: Sprout },
  { href: "/admin", label: "관리자", Icon: UserRound },
];

export function MobileTabbar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="모바일 하단 메뉴"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="grid grid-cols-5">
        {TABS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 py-2 text-[10.5px] ${
                active ? "font-bold text-brand" : "font-medium text-foreground/55"
              }`}
            >
              <Icon className="size-5" strokeWidth={active ? 2.3 : 1.8} aria-hidden />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
