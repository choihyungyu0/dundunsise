"use client";

import { useState } from "react";
import { SEOUL_DISTRICTS, SEOUL_VIEWBOX } from "@/lib/seoul-districts";

/**
 * 지역별 1식 평균 원가 — 서울 25개 자치구 벡터 지도 (시안 p38).
 * 실제 자치구 경계(공개 데이터)를 SVG path로 그려 확대해도 선명하고,
 * 구에 호버하면 원가 툴팁을 띄운다. 값은 원가 크기에 따라 5단계 그린으로 채색.
 */

const LEGEND = [
  { color: "#2F8A50", range: "500 - 520" },
  { color: "#5BA878", range: "480 - 499" },
  { color: "#8CC4A2", range: "460 - 479" },
  { color: "#BBDCC7", range: "440 - 459" },
  { color: "#DCEEE2", range: "420 - 439" },
];

export function SeoulMap() {
  const [hover, setHover] = useState<string | null>(null);
  const active = SEOUL_DISTRICTS.find((d) => d.name === hover) ?? null;

  return (
    <div className="relative">
      {/* 지도는 우측 범례 폭만큼 여백을 두어 강동·송파구가 가려지지 않게 한다 */}
      <svg
        viewBox={`0 0 ${SEOUL_VIEWBOX.w} ${SEOUL_VIEWBOX.h}`}
        className="h-auto w-full pr-[4.5rem] sm:pr-20"
        role="img"
        aria-label="서울 자치구별 1식 평균 원가 지도"
      >
        {/* 자치구 폴리곤 */}
        {SEOUL_DISTRICTS.map((d) => {
          const on = d.name === hover;
          return (
            <path
              key={d.name}
              d={d.d}
              fill={d.color}
              stroke="#ffffff"
              strokeWidth={on ? 2.4 : 1.4}
              className="cursor-pointer transition-[fill,stroke] duration-150"
              style={on ? { filter: "brightness(0.92)" } : undefined}
              onMouseEnter={() => setHover(d.name)}
              onMouseLeave={() => setHover((h) => (h === d.name ? null : h))}
            />
          );
        })}

        {/* 구 이름 + 원가 라벨 */}
        {SEOUL_DISTRICTS.map((d) => (
          <text
            key={`${d.name}-label`}
            x={d.cx}
            y={d.cy}
            textAnchor="middle"
            className="pointer-events-none select-none"
            fill="#1c211d"
          >
            <tspan fontSize="17" x={d.cx}>
              {d.name}
            </tspan>
            <tspan fontSize="16.5" fontWeight="700" x={d.cx} dy="19">
              {d.value}원
            </tspan>
          </text>
        ))}
      </svg>

      {/* 범례 — 우측 오버레이 (시안 p38) */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 rounded-lg bg-white/80 p-1.5 backdrop-blur-[2px]">
        <p className="text-[11px] text-muted-foreground">(원/식)</p>
        <ul className="mt-1.5 flex flex-col gap-1.5">
          {LEGEND.map((l) => (
            <li key={l.range} className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-3.5 rounded-[4px]"
                style={{ backgroundColor: l.color }}
              />
              <span className="tnum text-[11px] text-foreground/70">{l.range}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 호버 툴팁 — 좌상단 고정 pill */}
      {active && (
        <div className="pointer-events-none absolute left-2 top-2 rounded-lg bg-foreground/90 px-3 py-1.5 text-white shadow-md">
          <span className="text-[13px] font-bold">{active.name}</span>
          <span className="tnum ml-2 text-[13px]">{active.value}원/식</span>
        </div>
      )}
    </div>
  );
}
