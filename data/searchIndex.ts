// ============================================================
//  站内搜索索引
//  · 只汇总公开内容；需要密钥解锁的隐藏内容一律不进入索引
//  · 公开更新日志里若出现密钥 / 隐藏成就名称，做脱敏后再写入索引
//  · 数据以 data/events.ts、data/vault.ts、data/blog.ts 为唯一来源，不另写一份内容
// ============================================================

import {
  profile, identities, career, achievementGroups, personalities,
  gameLevels, changelog, hiddenAchievements, SECRET_CODE, versionFor,
  trophyTierInfo, events, friendSites,
} from "./events";
import { collectibles, vaultStyleInfo } from "./vault";
import { blogPosts } from "./blog";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export interface SearchItem {
  id: string;
  title: string;
  summary: string;
  group: string;
  color: string;
  href: string;   // 已带 basePath 与尾斜杠
  badge?: string;
  text: string;   // 小写后的可匹配文本
}

export const GROUP_COLOR: Record<string, string> = {
  "站点": "#22d3ee",
  "身份": "#a78bfa",
  "人格": "#f472b6",
  "档案": "#34d399",
  "成就": "#ffd76a",
  "更新日志": "#60a5fa",
  "游戏": "#ef4444",
  "藏馆": "#e0913f",
  "动态": "#22d3ee",
  "博客": "#a78bfa",
  "页面": "#22d3ee",
};

// 需要脱敏的词：密钥、隐藏页地址、隐藏成就名称
const REDACT_TERMS = [
  SECRET_CODE,
  "/secret",
  ...hiddenAchievements.map((h) => h.name),
];

function redact(s: string): string {
  let out = s;
  for (const t of REDACT_TERMS) {
    if (t) out = out.split(t).join("[REDACTED]");
  }
  return out;
}

// 把任意嵌套的数据结构展平成可检索文本
function flatten(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") return String(v);
  if (Array.isArray(v)) return v.map(flatten).join(" ");
  if (typeof v === "object") return Object.values(v as Record<string, unknown>).map(flatten).join(" ");
  return "";
}

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  let seq = 0;

  const add = (
    title: string, summary: string, group: string, href: string,
    parts: unknown[], badge?: string,
  ) => {
    const t = redact(title);
    const s = redact(summary);
    const extra = parts.map((p) => redact(flatten(p))).join(" ");
    items.push({
      id: `q${++seq}`,
      title: t,
      summary: s,
      group,
      color: GROUP_COLOR[group] || "#22d3ee",
      href: `${base}${href}`,
      badge: badge ? redact(badge) : undefined,
      text: `${t} ${s} ${group} ${extra}`.toLowerCase(),
    });
  };

  // ---- 站点概览 ----
  add("个人编年史 · 首页", `${profile.name}｜${profile.motto}`, "站点", "/#top",
    [profile.name, profile.nickname, profile.motto, profile.title, profile.description,
      "公开阅读", "无需登录", "首屏统计", "时间跨度 18 年", "铭记时刻 5 件"]);
  add("关于本站", "公开阅读，无需登录；未提供的信息一律标注「暂未接入」", "站点", "/#about",
    ["关于本站", "ABOUT THIS SITE", "档案状态", "身份档案 7 张", "成就徽章", "随笔日记", "博客", "改动记录", "持续补全中", "友情站点", "友情链接", profile.description]);

  // ---- 友情站点（关于本站板块内的公开链接）----
  friendSites.forEach((s) => {
    add(`${s.name} · 友情站点`, s.intro.join(" "), "站点", "/#about",
      [s.name, s.display, s.tag, s.intro, "友情站点", "友情链接", "FRIEND SITE", "sink", "关于本站"]);
  });

  // ---- 身份卡牌与各自的独立档案页 ----
  identities.forEach((i) => {
    add(`${i.name} · ${i.role}`, i.tagline, "身份", `/identity/${i.slug}/`,
      [flatten(i), "身份关键词", "介绍", "主要作品", "时间轴", "有关条目", "附属条目", "独立档案页"]);
  });

  // ---- 人格扑克牌（小王为公开彩蛋，非密钥内容）----
  personalities.forEach((p) => {
    const title = p.name === "???" ? `${p.card} · 人格牌` : `${p.card} ${p.name}`;
    const summary = p.signature || p.role || "人格牌阵 · 点击启动";
    add(title, summary, "人格", "/#personalities",
      [flatten(p), "人格牌阵", "启动动画", p.easterEgg ? "第五人格启动" : ""]);
  });

  // ---- 职业档案 ----
  add("职业档案", career.tagline, "档案", "/#career",
    [flatten(career), "事业线", "档案详情"]);

  // ---- 成就墙（隐藏分组不进入索引）----
  achievementGroups
    .filter((g) => g.name !== "隐藏")
    .forEach((g) => {
      g.achievements.forEach((a) => {
        const tier = a.tier ? trophyTierInfo[a.tier].label : "黄铜";
        add(a.name, a.description, "成就", "/#achievements",
          [flatten(a), g.name, g.subtitle, tier, a.done ? "已解锁" : "未解锁", "成就墙", "奖杯架"],
          a.date);
      });
    });

  // ---- 消消乐关卡 ----
  gameLevels.forEach((l) => {
    add(`第 ${l.level} 关 · ${l.name}`, `目标 ${l.target} 分 · 限时 ${l.time} 秒 · ${l.rows}×${l.cols}`,
      "游戏", "/#game",
      [flatten(l), "消消乐", "三消", "五种图标", "红三角", "绿正方", "黄闪电", "紫太极", "蓝方"]);
  });

  // ---- 霓虹藏馆藏品 ----
  collectibles.forEach((c) => {
    add(`${c.code} · ${c.name}`, c.desc, "藏馆", "/vault/",
      [flatten(c), vaultStyleInfo[c.style].label, vaultStyleInfo[c.style].en,
        "霓虹藏馆", "收藏架", "点击查看详情", "长按拖动换位"]);
  });

  // ---- 博客随笔 / 日记（按日期自动排序，内容来自 data/blog.ts）----
  blogPosts.forEach((p) => {
    add(`${p.date} · ${p.title}`, p.summary || p.content[0] || "", "博客", "/blog/",
      [p.kind, p.title, p.summary, p.content, p.tags, p.mood, p.date,
        "博客", "随笔", "日记", "按时间排序"], p.date);
  });

  // ---- 最新动态 / 时间轴 ----
  add("最新动态 / 时间轴", events.length ? `共 ${events.length} 条动态` : "暂未接入", "动态", "/#timeline",
    ["最新动态", "时间轴", flatten(events), "暂未接入"]);

  // ---- 更新日志（公开内容，但密钥与隐藏成就名称脱敏）----
  changelog.forEach((c, i) => {
    const ver = versionFor(i + 1);
    add(`${ver} · ${c.title}`, c.desc, "更新日志", "/changelog/",
      [c.date, c.tag, c.title, c.desc, ver], ver);
  });

  // ---- 页面 / 板块入口（不含隐藏成就页）----
  const pages: Array<[string, string, string, string]> = [
    ["首页", "HOME · 开篇 / 头像 / 统计", "/#top", "开篇 头像 时间跨度 铭记时刻"],
    ["身份", "IDENTITIES · 七张身份卡", "/#identities", "身份卡牌 独立档案页"],
    ["人格", "PERSONALITIES · 人格牌阵", "/#personalities", "扑克牌 K Q A J 大王 小王"],
    ["游戏", "GAME · 五关消消乐", "/#game", "消消乐 五关 三消"],
    ["动态", "TIMELINE · 最新动态", "/#timeline", "时间轴 动态"],
    ["成就", "ACHIEVEMENTS · 成就墙", "/#achievements", "成就墙 建造 作品 现场 远行"],
    ["关于本站", "ABOUT · 站点说明", "/#about", "档案状态 内容补全"],
    ["更新日志", "CHANGELOG · 版本记录", "/changelog/", "版本号 改动记录"],
    ["留言板", "GUESTBOOK · 访客留言", "/#guestbook", "匿名 署名 留言墙 像素头像"],
    ["霓虹藏馆", "NEON VAULT · 藏品陈列", "/vault/", "收藏架 废土 赛博朋克 混合改造 摄像头"],
    ["奖杯架", "TROPHIES · 奖杯陈列", "/trophies/", "黄铜 白银 钻石 顶级 奖杯"],
    ["博客", "BLOG · 随笔与日记归档", "/blog/", "随笔 日记 按时间排序 年份分组 博客手记"],
    ["站点状态", "SYSTEM DASHBOARD · 实时数据总览", "/#dashboard", "状态仪表盘 版本 改动次数 成就完成度 藏品 留言 实时统计"],
  ];
  pages.forEach(([label, en, href, extra]) => {
    add(label, en, "页面", href, [label, en, extra, "板块入口"]);
  });

  return items;
}

// 多关键词按空格分词，全部命中才算匹配；标题命中优先
export function searchSite(index: SearchItem[], query: string): SearchItem[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const score = (it: SearchItem) => {
    const t = it.title.toLowerCase();
    const s = it.summary.toLowerCase();
    return (terms.some((x) => t.includes(x)) ? 10 : 0)
      + (terms.every((x) => t.includes(x)) ? 5 : 0)
      + (terms.some((x) => s.includes(x)) ? 2 : 0);
  };
  return index
    .filter((it) => terms.every((t) => it.text.includes(t)))
    .map((it, i) => ({ it, i, s: score(it) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.it);
}
