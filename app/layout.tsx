import type { Metadata } from "next";
import "./globals.css";
import "./devices.css"; // vendored (Devices.css v0.2.0, MIT) — no runtime dep
import { SmoothScroll } from "@/components/site/smooth-scroll";
import localFont from "next/font/local";
import { Preloader } from "@/components/site/preloader";
import { ScrollProgress } from "@/components/site/scroll-progress";

// Self-hosted Pretendard Variable (OFL) — body / UI · 사이트 전역 단일 폰트.
const pretendard = localFont({
  src: "../public/fonts/PretendardVariable.woff2",
  weight: "45 920",
  variable: "--font-pretendard",
  display: "swap",
  preload: true,
});

const SITE_NAME = "든든시세";
const SITE_DESC =
  "가락시장 경락 시세를 학교급식 '식단 1인 원가'로 번역하는 웹 서비스. 영양(교)사가 식단을 입력하면 식재료별 도매 시세 추이와 원가 변동을 즉시 확인하고, 급등 품목에 대한 대체 식재료를 추천받습니다.";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — 가락시장 시세로 학교급식 식단 원가를 미리 보는 서비스`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESC,
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — 학교급식 식단 원가 미리보기`,
    description: SITE_DESC,
  },
  robots: { index: false, follow: false }, // 프로토타입 단계 — 색인 차단
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={pretendard.variable}
    >
      <body className="antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          본문으로 건너뛰기
        </a>
        <SmoothScroll>
          <Preloader />
          {children}
        </SmoothScroll>
        <ScrollProgress />
      </body>
    </html>
  );
}
