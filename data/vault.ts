// ============================================================
//  霓虹藏馆 · 藏品数据
//  藏品为装饰性陈列物件（废土 / 赛博朋克风格），只描述外观形态，
//  不记录任何未经提供的个人收藏经历。
//  detail 字段留空时，详情页显示「暂未接入 · 内容待补充」占位。
// ============================================================

export type VaultStyle = "wasteland" | "cyber" | "hybrid";
export type ArtKind =
  | "tape" | "eye" | "tube" | "mask" | "crt" | "chip"
  | "gear" | "holo" | "barrel" | "jack" | "meter" | "fiber";
export type CollectibleShape = "hex" | "diamond" | "circle" | "square" | "capsule" | "triangle";

export interface Collectible {
  id: string;
  code: string;
  name: string;
  kind: ArtKind;
  shape: CollectibleShape;
  style: VaultStyle;
  desc: string;        // 外形 / 物件描述（通用，不涉及个人经历）
  detail?: string[];   // 详细介绍（未提供则显示占位）
  glow: string;        // 霓虹主色
}

export const vaultStyleInfo: Record<VaultStyle, { label: string; en: string; color: string }> = {
  wasteland: { label: "废土", en: "WASTELAND", color: "#e0913f" },
  cyber:     { label: "赛博朋克", en: "CYBERPUNK", color: "#22d3ee" },
  hybrid:    { label: "混合改造", en: "HYBRID", color: "#a78bfa" },
};

export const collectibles: Collectible[] = [
  { id: "v01", code: "V-01", name: "锈蚀磁带",   kind: "tape",   shape: "square",   style: "wasteland", glow: "#e0913f", desc: "旧式模拟存储带，外壳氧化，标签已经褪色。" },
  { id: "v02", code: "V-02", name: "破损义眼",   kind: "eye",    shape: "circle",   style: "cyber",     glow: "#22d3ee", desc: "义体光学元件，镜面带裂纹，边缘留有接口。" },
  { id: "v03", code: "V-03", name: "霓虹灯管",   kind: "tube",   shape: "capsule",  style: "cyber",     glow: "#f472b6", desc: "气体放电灯管残段，两端金属接头仍完好。" },
  { id: "v04", code: "V-04", name: "滤毒面罩",   kind: "mask",   shape: "hex",      style: "wasteland", glow: "#e0913f", desc: "橡胶面罩配双滤罐，表面覆着一层尘土。" },
  { id: "v05", code: "V-05", name: "显像管终端", kind: "crt",    shape: "square",   style: "hybrid",    glow: "#a78bfa", desc: "老式阴极射线显示终端，屏幕呈微弧面。" },
  { id: "v06", code: "V-06", name: "数据芯片",   kind: "chip",   shape: "square",   style: "cyber",     glow: "#22d3ee", desc: "方形封装芯片，四周引脚整齐，中央刻印模糊。" },
  { id: "v07", code: "V-07", name: "齿轮组",     kind: "gear",   shape: "circle",   style: "wasteland", glow: "#e0913f", desc: "大小两枚金属齿轮，齿缘有明显磨损。" },
  { id: "v08", code: "V-08", name: "全息投影仪", kind: "holo",   shape: "triangle", style: "cyber",     glow: "#a78bfa", desc: "锥形投射装置，底座带环形线圈。" },
  { id: "v09", code: "V-09", name: "铁皮油桶",   kind: "barrel", shape: "capsule",  style: "wasteland", glow: "#e0913f", desc: "锈蚀铁皮桶身，三道加固横箍。" },
  { id: "v10", code: "V-10", name: "神经接插件", kind: "jack",   shape: "hex",      style: "cyber",     glow: "#ef4444", desc: "多针插头连着编织线缆，触点微微发亮。" },
  { id: "v11", code: "V-11", name: "辐射计量器", kind: "meter",  shape: "circle",   style: "hybrid",    glow: "#34d399", desc: "圆形表盘与指针，外圈刻度泛黄。" },
  { id: "v12", code: "V-12", name: "光纤束",     kind: "fiber",  shape: "diamond",  style: "cyber",     glow: "#22d3ee", desc: "一束细光纤，末端散射着冷色光点。" },
];
