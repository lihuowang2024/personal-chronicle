"use client";

import { trophyTierInfo, type TrophyTier } from "@/data/events";

interface Props {
  tier: TrophyTier;
  locked?: boolean;
  icon?: string;
  uid: string;
  size?: number;
}

/** 用内联 SVG 绘制四种级别的霓虹奖杯，locked 时呈暗色锁定态。 */
export default function Trophy({ tier, locked = false, icon, uid, size = 120 }: Props) {
  const info = trophyTierInfo[tier];
  const c1 = locked ? "#2a3145" : info.color;
  const c2 = locked ? "#171c2b" : info.glow;
  const gid = `g-${uid}`;
  const key = `k-${uid}`;

  return (
    <div
      className={`trophy-art tier-${tier} ${locked ? "locked" : ""}`}
      style={{ width: size, height: size * (140 / 120) }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 140" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c2} />
            <stop offset="45%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
          <radialGradient id={key} cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor={c2} stopOpacity="0.55" />
            <stop offset="100%" stopColor={c2} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 光晕 */}
        <ellipse cx="60" cy="62" rx="52" ry="58" fill={`url(#${key})`} />

        {tier === "bronze" && (
          <g stroke={`url(#${gid})`} strokeWidth="2.4" fill="none" strokeLinejoin="round">
            <path d="M40 28 h40 v16 c0 16 -8 26 -20 26 s-20 -10 -20 -26 z" fill={`url(#${gid})`} fillOpacity="0.28" />
            <path d="M40 33 h-9 c-4 0 -6 4 -6 9 0 10 6 16 15 17" />
            <path d="M80 33 h9 c4 0 6 4 6 9 0 10 -6 16 -15 17" />
            <path d="M60 70 v16 M46 94 h28 M50 100 h20" strokeWidth="3" />
            <path d="M44 86 l16 8 16 -8" strokeWidth="2" />
          </g>
        )}

        {tier === "silver" && (
          <g stroke={`url(#${gid})`} strokeWidth="2.4" fill="none" strokeLinejoin="round">
            <path d="M38 26 h44 v18 c0 20 -10 32 -22 32 s-22 -12 -22 -32 z" fill={`url(#${gid})`} fillOpacity="0.28" />
            <path d="M38 32 h-11 c-5 0 -7 5 -7 11 0 12 8 19 18 20" />
            <path d="M82 32 h11 c5 0 7 5 7 11 0 12 -8 19 -18 20" />
            <path d="M60 76 v16 M44 96 h32 M48 103 h24" strokeWidth="3" />
            <path d="M52 44 q8 8 16 0" strokeWidth="1.6" strokeOpacity="0.8" />
          </g>
        )}

        {tier === "diamond" && (
          <g stroke={`url(#${gid})`} strokeWidth="2.2" fill="none" strokeLinejoin="round">
            <path d="M60 16 l20 14 -4 22 -16 14 -16 -14 -4 -22 z" fill={`url(#${gid})`} fillOpacity="0.24" />
            <path d="M60 16 v50 M44 30 h32 M44 30 l16 14 16 -14" strokeWidth="1.3" strokeOpacity="0.85" />
            <path d="M60 66 v12 M46 84 l14 8 14 -8 M50 92 h20" strokeWidth="2.8" />
            <path d="M60 40 l5 6 -5 6 -5 -6 z" fill={c2} fillOpacity="0.9" stroke="none" />
          </g>
        )}

        {tier === "legendary" && (
          <g stroke={`url(#${gid})`} strokeWidth="2.4" fill="none" strokeLinejoin="round">
            {/* 王冠 */}
            <path d="M42 14 l8 9 10 -14 10 14 8 -9 -3 14 H45 z" fill={`url(#${gid})`} fillOpacity="0.5" />
            <path d="M36 30 h48 v18 c0 22 -11 34 -24 34 s-24 -12 -24 -34 z" fill={`url(#${gid})`} fillOpacity="0.3" />
            <path d="M36 36 h-12 c-6 0 -8 6 -8 12 0 14 10 22 21 22" />
            <path d="M84 36 h12 c6 0 8 6 8 12 0 14 -10 22 -21 22" />
            <path d="M60 82 v14 M42 100 h36 M48 108 h24" strokeWidth="3.4" />
            <path d="M60 52 l4 7 8 1 -6 6 2 8 -8 -4 -8 4 2 -8 -6 -6 8 -1 z" fill={c2} fillOpacity="0.85" stroke="none" />
          </g>
        )}

        {/* 成就图标嵌入 */}
        {icon && (
          <text x="60" y={tier === "legendary" ? "63" : tier === "diamond" ? "48" : "52"} textAnchor="middle" fontSize="18" opacity={locked ? 0.45 : 0.95}>
            {icon}
          </text>
        )}
      </svg>
    </div>
  );
}
