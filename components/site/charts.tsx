/**
 * 시안 공통 SVG 차트 — 서버 컴포넌트로 렌더 가능(인터랙션 없음).
 * 그린 라인 + 그라데이션 영역 + 도트 + 말풍선 뱃지(시안 p3·p17·p38).
 */

const GREEN = "#22874f";
const DEEP = "#34844c";

function path(points: [number, number][]) {
  return points
    .map(([x, y], i) => (i === 0 ? `M${x},${y}` : `L${x},${y}`))
    .join(" ");
}

/** 완만한 곡선(Catmull-Rom → Bezier 근사) */
function smoothPath(pts: [number, number][]) {
  if (pts.length < 3) return path(pts);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export type TrendChartProps = {
  data: number[];
  labels: string[];
  /** y축 눈금 값 (없으면 자동) */
  yTicks?: number[];
  yMax?: number;
  yMin?: number;
  /** 마지막 점 말풍선 라벨 (예: "487원") */
  badge?: string;
  /** 말풍선 두 번째 줄 (예: "2026.06" — 관리자 시안 p38) */
  badgeSub?: string;
  /** 라인 아래 그라데이션 영역 채움 (랜딩 p3 ○ / 원가분석 p17 ×) */
  fill?: boolean;
  /** y축 눈금 뒤에 붙일 단위 (랜딩 시안은 "원", 나머지는 캡션으로 대체) */
  yUnit?: string;
  /** 각 점 위 값 라벨 표시 (p17 하단 차트) */
  pointLabels?: string[];
  height?: number;
  /** viewBox 가로폭 — 좁은 카드에서는 400 정도로 줄여야 라벨이 읽힌다 */
  width?: number;
  className?: string;
  id?: string;
};

/** 랜딩·원가분석·관리자 공용 그린 라인+영역 차트 */
export function TrendChart({
  data,
  labels,
  yTicks,
  yMax,
  yMin = 0,
  badge,
  badgeSub,
  fill = true,
  yUnit = "",
  pointLabels,
  height = 220,
  width = 720,
  className,
  id = "tc",
}: TrendChartProps) {
  const W = width;
  const H = height;
  const padL = 44;
  const padR = badge ? 56 : 24;
  const padT = badge || pointLabels ? 34 : 16;
  const padB = 28;
  const inset = 20; // 첫·끝 포인트를 축에서 안쪽으로 (시안 p17)

  const max = yMax ?? Math.max(...data) * 1.25;
  const min = yMin;
  const ticks = yTicks ?? [min, (min + max) / 3, ((min + max) * 2) / 3, max].map(Math.round);

  const x = (i: number) =>
    padL + inset + (i * (W - padL - padR - inset * 2)) / (data.length - 1);
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const pts: [number, number][] = data.map((v, i) => [x(i), y(v)]);
  const line = smoothPath(pts);
  const area = `${line} L${x(data.length - 1)},${H - padB} L${x(0)},${H - padB} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label={`추이 차트, 최근 값 ${data[data.length - 1]}`}
    >
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={GREEN} stopOpacity="0.28" />
          <stop offset="100%" stopColor={GREEN} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* y 그리드 + 라벨 */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={padL} x2={W - padR + 12} y1={y(t)} y2={y(t)} stroke="#e6ebe6" strokeWidth="1" />
          <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8a938c">
            {t.toLocaleString("ko-KR")}
            {yUnit}
          </text>
        </g>
      ))}

      {fill && <path d={area} fill={`url(#${id}-fill)`} />}
      <path d={line} fill="none" stroke={GREEN} strokeWidth="2.5" strokeLinecap="round" />

      {pts.map(([px, py], i) => (
        <g key={i}>
          <circle cx={px} cy={py} r="4" fill={GREEN} stroke="#fff" strokeWidth="1.5" />
          {pointLabels?.[i] && (
            <text
              x={px}
              y={py - 14}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill={GREEN}
            >
              {pointLabels[i]}
            </text>
          )}
        </g>
      ))}

      {/* x 라벨 */}
      {labels.map((l, i) => (
        <text key={l + i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#8a938c">
          {l}
        </text>
      ))}

      {/* 말풍선 뱃지 (badgeSub 있으면 2줄 — 관리자 시안) */}
      {badge && (
        <g transform={`translate(${Math.min(last[0], W - padR - 4)}, ${last[1] - 16})`}>
          <rect
            x={badgeSub ? -34 : -30}
            y={badgeSub ? -40 : -24}
            width={badgeSub ? 68 : 60}
            height={badgeSub ? 40 : 24}
            rx="6"
            fill={DEEP}
          />
          <path d="M-4,0 L4,0 L0,6 Z" fill={DEEP} />
          {badgeSub ? (
            <>
              <text x="0" y="-24" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#fff">
                {badge}
              </text>
              <text x="0" y="-9" textAnchor="middle" fontSize="10.5" fill="#dcede2">
                {badgeSub}
              </text>
            </>
          ) : (
            <text x="0" y="-7.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#fff">
              {badge}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}

/** 원가 구성 도넛 (p17) */
export function Donut({
  segments,
  size = 108,
  thickness = 22,
  className,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  thickness?: number;
  className?: string;
}) {
  const r = (size - thickness) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden>
      {segments.map((s, i) => {
        const frac = s.value / 100;
        const dash = frac * circ;
        const offset = -acc * circ;
        acc += frac;
        return (
          <circle
            key={i}
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth={thickness}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${c} ${c})`}
          />
        );
      })}
    </svg>
  );
}

/** 미니 스파크라인 (전월 대비 카드·수요공급 카드) */
export function Spark({
  data,
  width = 180,
  height = 56,
  color = GREEN,
  dots = true,
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  dots?: boolean;
  className?: string;
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pad = 6;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (data.length - 1);
  const y = (v: number) =>
    pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2);
  const pts: [number, number][] = data.map((v, i) => [x(i), y(v)]);
  const gid = `sp-${color.replace("#", "")}-${data.length}`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`${smoothPath(pts)} L${x(data.length - 1)},${height - pad} L${x(0)},${height - pad} Z`}
        fill={`url(#${gid})`}
      />
      <path d={smoothPath(pts)} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      {dots &&
        pts.map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r="2.6" fill={color} stroke="#fff" strokeWidth="1" />
        ))}
    </svg>
  );
}
