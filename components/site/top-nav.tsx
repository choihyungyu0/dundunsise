"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";

/**
 * 시안 공통 상단 네비 (전 페이지 적용).
 * 좌: 로고(그릇 아이콘 + 든든/시세 워드마크) + 태그라인
 * 중: 메뉴 5개(활성 = 그린 텍스트 + 밑줄)
 * 우: 로그인 pill(비로그인) 또는 사용자명 + ▾(로그인 상태)
 */
const MENU = [
  { href: "/", label: "서비스 소개" },
  { href: "/report", label: "원가 분석" },
  { href: "/prices", label: "시세 추이" },
  { href: "/substitute", label: "대체 추천" },
  { href: "/admin", label: "관리자 모니터" },
];

export function TopNav({ user }: { user?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        {/* 로고 */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Image
            src="/design/logo-icon.png"
            alt=""
            width={44}
            height={41}
            priority
            className="h-9 w-auto lg:h-10"
          />
          <span className="text-[1.35rem] font-extrabold tracking-tight lg:text-2xl">
            <span className="text-[#252b33]">든든</span>
            <span className="text-brand">시세</span>
          </span>
        </Link>
        <span className="hidden whitespace-nowrap text-xs leading-tight text-muted-foreground xl:block 2xl:text-[0.8rem]">
          가락시장 경락 시세로 학교급식 식단 원가를 미리 보는 서비스
        </span>

        {/* 메뉴 */}
        <nav className="ml-auto hidden items-center gap-7 lg:flex xl:gap-9">
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className={`relative py-1 text-[0.95rem] transition-colors ${
                isActive(m.href)
                  ? "font-bold text-brand after:absolute after:-bottom-[calc(1.05rem)] after:left-0 after:h-[2.5px] after:w-full after:rounded-full after:bg-brand"
                  : "font-medium text-foreground/80 hover:text-brand"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>

        {/* 로그인 / 사용자 */}
        <div className="ml-auto flex items-center gap-2 lg:ml-6">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium shadow-sm transition hover:border-brand/40 hover:text-brand"
          >
            <UserRound className="size-4" aria-hidden />
            <span className="hidden sm:inline">
              {user ?? "학교/급식시설 로그인"}
            </span>
            {user && <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />}
          </button>

          {/* 모바일 햄버거 */}
          <button
            type="button"
            aria-label="메뉴 열기"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-foreground/70 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* 모바일 드롭다운 메뉴 */}
      {open && (
        <nav className="border-t border-border bg-white px-4 py-2 lg:hidden">
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              onClick={() => setOpen(false)}
              className={`block rounded-lg px-3 py-2.5 text-[0.95rem] ${
                isActive(m.href)
                  ? "bg-tint font-bold text-brand"
                  : "font-medium text-foreground/80"
              }`}
            >
              {m.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
