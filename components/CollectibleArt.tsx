import type { ReactNode } from "react";
import type { ArtKind } from "@/data/vault";

// 12 种不同外形的藏品图形：统一 100×100 视图，描边继承藏品霓虹色
const shapes: Record<ArtKind, ReactNode> = {
  tape: (
    <>
      <rect x="14" y="26" width="72" height="48" rx="4" />
      <circle cx="34" cy="50" r="9" />
      <circle cx="66" cy="50" r="9" />
      <rect x="43" y="42" width="14" height="16" rx="2" />
      <path d="M22 34h56M22 66h56" opacity=".45" />
    </>
  ),
  eye: (
    <>
      <circle cx="50" cy="50" r="30" />
      <circle cx="50" cy="50" r="16" />
      <circle cx="50" cy="50" r="6" fill="currentColor" stroke="none" opacity=".75" />
      <path d="M50 12v10M50 78v10M12 50h10M78 50h10" />
      <path d="M28 30l7 7M72 30l-7 7" opacity=".55" />
    </>
  ),
  tube: (
    <>
      <rect x="18" y="40" width="64" height="20" rx="10" />
      <path d="M18 44v12M82 44v12" />
      <path d="M30 50h40" opacity=".55" strokeWidth="4" />
      <path d="M12 50H6M88 50h6" />
      <path d="M36 32l4 5M50 28v6M64 32l-4 5" opacity=".5" />
    </>
  ),
  mask: (
    <>
      <path d="M30 24h40l6 26-16 26H40L24 50z" />
      <circle cx="38" cy="46" r="7" />
      <circle cx="62" cy="46" r="7" />
      <rect x="34" y="66" width="32" height="14" rx="6" />
      <path d="M30 24l-8-6M70 24l8-6" />
    </>
  ),
  crt: (
    <>
      <rect x="12" y="20" width="76" height="56" rx="6" />
      <rect x="20" y="28" width="60" height="38" rx="3" />
      <path d="M40 84h20M50 76v8" />
      <circle cx="80" cy="70" r="2.5" fill="currentColor" stroke="none" />
      <path d="M26 40h30M26 50h20" opacity=".5" />
    </>
  ),
  chip: (
    <>
      <rect x="26" y="26" width="48" height="48" rx="3" />
      <rect x="38" y="38" width="24" height="24" rx="2" />
      <path d="M34 26v-10M50 26v-10M66 26v-10M34 74v10M50 74v10M66 74v10M26 34h-10M26 50h-10M26 66h-10M74 34h10M74 50h10M74 66h10" />
    </>
  ),
  gear: (
    <>
      <circle cx="42" cy="50" r="24" />
      <circle cx="42" cy="50" r="8" />
      <path d="M42 20v-8M42 80v8M12 50h-8M72 50h8M21 29l-6-6M63 71l6 6M63 29l6-6M21 71l-6 6" />
      <circle cx="78" cy="34" r="12" />
      <circle cx="78" cy="34" r="4" />
    </>
  ),
  holo: (
    <>
      <path d="M50 16L22 66h56z" opacity=".55" />
      <path d="M50 16v50M22 66l28-18 28 18" opacity=".4" />
      <ellipse cx="50" cy="76" rx="30" ry="8" />
      <path d="M20 76h60" />
      <circle cx="50" cy="44" r="3" fill="currentColor" stroke="none" />
    </>
  ),
  barrel: (
    <>
      <path d="M28 20h44v60H28z" />
      <ellipse cx="50" cy="20" rx="22" ry="6" />
      <path d="M28 38h44M28 58h44M28 76h44" opacity=".7" />
      <path d="M38 26v48M62 26v48" opacity=".3" />
    </>
  ),
  jack: (
    <>
      <rect x="20" y="36" width="28" height="28" rx="4" />
      <path d="M48 44h14v12H48" />
      <path d="M62 40l8 4v12l-8 4" />
      <path d="M14 42h6M14 50h6M14 58h6" />
      <path d="M70 50c10 0 12 12 20 12" opacity=".6" />
      <circle cx="34" cy="50" r="4" />
    </>
  ),
  meter: (
    <>
      <circle cx="50" cy="52" r="32" />
      <circle cx="50" cy="52" r="24" opacity=".5" />
      <path d="M50 52l16-14" strokeWidth="3" />
      <circle cx="50" cy="52" r="3.5" fill="currentColor" stroke="none" />
      <path d="M30 34l4 4M50 28v5M70 34l-4 4M26 52h5M74 52h-5" opacity=".7" />
      <path d="M40 14h20v8H40z" />
    </>
  ),
  fiber: (
    <>
      <path d="M20 78c10-30 6-46 18-62M34 78c12-28 10-48 22-62M50 78c14-26 12-46 26-58M66 78c12-20 10-34 20-44" />
      <circle cx="38" cy="16" r="3" fill="currentColor" stroke="none" />
      <circle cx="56" cy="16" r="3" fill="currentColor" stroke="none" />
      <circle cx="76" cy="20" r="3" fill="currentColor" stroke="none" />
      <circle cx="86" cy="34" r="3" fill="currentColor" stroke="none" />
      <rect x="14" y="76" width="72" height="8" rx="3" />
    </>
  ),
};

export default function CollectibleArt({ kind, size = 76 }: { kind: ArtKind; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {shapes[kind]}
    </svg>
  );
}
