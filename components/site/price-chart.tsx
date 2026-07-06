"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { seriesStats } from "@/lib/report-data";

/**
 * 24개월 시세 라인 차트 — 순수 SVG.
 * 최고/최저 마커, 폭염 구간 음영, x축 라벨(분기)만 노출.
 */
export function PriceChart({
  data,
  labels,
  highlight = [],
  format = (n) => String(n),
  height = 320,
}: {
  data: number[];
  labels: string[];
  highlight?: number[]; // 음영 처리할 인덱스(폭염 등)
  format?: (n: number) => string;
  height?: number;
}) {
  const uid = useId().replace(/:/g, "");
  const W = 900;
  const H = height;
  const padL = 64;
  const padR = 24;
  const padT = 24;
  const padB = 40;
  const iw = W - padL - padR;
  const ih = H - padT - padB;

  const { min, max, minIdx, maxIdx } = seriesStats(data);
  const span = max - min || 1;
  const yPad = span * 0.15;
  const lo = min - yPad;
  const hi = max + yPad;

  const x = (i: number) => padL + (i / (data.length - 1)) * iw;
  const y = (v: number) => padT + ih - ((v - lo) / (hi - lo)) * ih;

  const pts = data.map((v, i) => [x(i), y(v)] as const);
  const line = pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
  const area =
    `${padL},${padT + ih} ` +
    pts.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(" ") +
    ` ${padL + iw},${padT + ih}`;

  // y축 눈금 3개
  const ticks = [lo + (hi - lo) * 0.15, (lo + hi) / 2, hi - (hi - lo) * 0.15];
  // x축 라벨: 약 6개 간격
  const step = Math.ceil(data.length / 6);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="24개월 시세 추이">
      <defs>
        <linearGradient id={`grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 폭염 구간 음영 */}
      {highlight.length > 0 && (
        <rect
          x={x(Math.min(...highlight)) - iw / (data.length - 1) / 2}
          y={padT}
          width={(Math.max(...highlight) - Math.min(...highlight) + 1) * (iw / (data.length - 1))}
          height={ih}
          fill="#dc2626"
          opacity={0.06}
        />
      )}

      {/* y 눈금선 + 라벨 */}
      {ticks.map((tv, i) => (
        <g key={i}>
          <line x1={padL} x2={padL + iw} y1={y(tv)} y2={y(tv)} stroke="var(--border)" strokeWidth={1} />
          <text x={padL - 10} y={y(tv) + 4} textAnchor="end" className="fill-[var(--muted-foreground)]" fontSize="12">
            {format(Math.round(tv))}
          </text>
        </g>
      ))}

      {/* x 라벨 */}
      {labels.map((lb, i) =>
        i % step === 0 || i === labels.length - 1 ? (
          <text key={i} x={x(i)} y={H - 14} textAnchor="middle" className="fill-[var(--muted-foreground)]" fontSize="12">
            {lb}
          </text>
        ) : null
      )}

      {/* 영역 + 라인 */}
      <polygon points={area} fill={`url(#grad-${uid})`} />
      <motion.polyline
        points={line}
        fill="none"
        stroke="var(--brand)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, ease: "easeInOut" }}
      />

      {/* 최고/최저 마커 */}
      {[
        { idx: maxIdx, v: max, label: "최고", color: "#dc2626", dy: -12 },
        { idx: minIdx, v: min, label: "최저", color: "#059669", dy: 20 },
      ].map((m) => (
        <g key={m.label}>
          <circle cx={x(m.idx)} cy={y(m.v)} r={4.5} fill={m.color} />
          <text
            x={x(m.idx)}
            y={y(m.v) + m.dy}
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
            fill={m.color}
          >
            {m.label} {format(m.v)}
          </text>
        </g>
      ))}
    </svg>
  );
}
