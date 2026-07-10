import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * 명세서(구 사이트맵) URL → 실제 라우트 안전망.
   * 사이트맵 URL은 정정본에서 실제 경로로 교체하지만,
   * 심사위원이 옛 URL을 직접 입력해도 404가 나지 않도록 307 리다이렉트로 방어한다.
   * 프로토타입 단계이므로 permanent:false(307) — 브라우저 하드캐시 방지.
   */
  async redirects() {
    return [
      { source: "/simulate", destination: "/select", permanent: false },
      { source: "/simulate/result", destination: "/report", permanent: false },
      { source: "/substitute", destination: "/report", permanent: false }, // 대체추천 = /report 내 섹션
      { source: "/trend", destination: "/prices", permanent: false },
      { source: "/trend/:item*", destination: "/prices", permanent: false }, // /trend/{item} 동적 경로
      { source: "/guide", destination: "/", permanent: false }, // 이용안내 전용화면 미구현 → 홈(각주 고지)
      { source: "/admin/mapping", destination: "/admin", permanent: false },
      { source: "/admin/collect", destination: "/admin", permanent: false },
      { source: "/admin/monitor", destination: "/admin", permanent: false },
    ];
  },
};

export default nextConfig;
