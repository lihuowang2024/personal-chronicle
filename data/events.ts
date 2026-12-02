// ============================================================
//  个人编年史 · 数据文件（霓虹互动版）
//  日常维护只改这一个文件：
//    1. profile       —— 个人信息
//    2. identities    —— 身份卡牌（点击进入各自的独立档案页）
//    3. career        —— 职业档案（点击可看详情）
//    4. events        —— 最新动态（当前暂未接入）
//    5. achievementGroups —— 成就墙（点击可看详情）
//    6. hiddenAchievements —— 隐藏成就（密钥解锁后展示）
//    7. changelog        —— 更新日志（每次改动追加一条，版本号自动生成）
// ============================================================

export const profile = {
  name: "至不渝",
  nickname: "至不渝",
  title: "个人编年史",
  motto: "盼此生，至不渝",
  description: "把我在不同身份下做过的事、写过的话，按时间线摊开在这里。公开阅读，无需登录。",
  avatar: "/avatar.jpg",
  links: [{ label: "GitHub", url: "https://github.com/lihuowang2024" }],
};

// ============ 友情站点 ============
// 「关于本站」展示的友链。介绍依据友站公开页面客观描述，不虚构内容。
export interface FriendSite {
  name: string;      // 站点名称
  display: string;   // 展示的域名
  url: string;       // 点击跳转的完整地址
  tag: string;       // 标签
  intro: string[];   // 几句介绍
}

export const friendSites: FriendSite[] = [
  {
    name: "我的编年史",
    display: "sink.shanxiaoxia.cn",
    url: "https://sink.shanxiaoxia.cn/",
    tag: "友情站点 · FRIEND SITE",
    intro: [
      "同样是一座把过往摊开在网上的个人编年史，按时间线记录不同身份下的纪事。",
      "站里以身份为线索，收录说唱、视频等作品与最新动态，也有一面成就墙。",
      "本站最初的风格与分类，正是参考这座友站而来。",
    ],
  },
];

// 首页四项统计中的前两项：按用户指定值固定显示。
// 若把某项改为 null，则该项恢复为自动从 events 计算（时间跨度=首尾年份差，铭记时刻=动态条数）。
export const heroStats: { spanYears: number | null; moments: number | null } = {
  spanYears: 18,  // 时间跨度（年）
  moments: 5,     // 铭记时刻（件）
};

export const categories = {
  milestone: { label: "人生大事", color: "#f472b6" },
  study:     { label: "学业",     color: "#60a5fa" },
  career:    { label: "事业",     color: "#34d399" },
  travel:    { label: "旅行",     color: "#fbbf24" },
  creation:  { label: "创作",     color: "#a78bfa" },
  music:     { label: "音乐",     color: "#f472b6" },
  life:      { label: "日常",     color: "#22d3ee" },
} as const;

export type CategoryKey = keyof typeof categories;

export interface ChronicleEvent {
  date: string;
  title: string;
  description?: string;
  category: CategoryKey;
  identity?: string;
  location?: string;
  highlight?: boolean;
  detail?: string[];
}

// 最新动态：暂未接入，不填充任何未提供的信息
export const events: ChronicleEvent[] = [];

// ============ 身份卡牌 ============
// 每张身份卡都有一个独立档案页：/identity/{slug}
// 下列可选字段对应档案页的各板块；未提供时页面显示「暂未接入」占位，不编造内容。
//
// 关键词 / 有关条目 / 附属条目既可写成字符串，也可写成对象：
//   { label, desc?, detail?, href? }
//   · detail  —— 点击后弹出的详细介绍（数组，每段一行）；未提供显示「暂未接入」
//   · href    —— 相关页面链接；配置后弹窗内出现「打开相关页面」按钮，可直接跳转
//   · desc    —— 一句话简介
// 不填 detail / href 时不会编造内容，只展示占位。
export interface IdentityEntry {
  label: string;
  desc?: string;
  detail?: string[];
  href?: string;
}
export type IdentityKeyword = string | IdentityEntry;
export type IdentityRelated = string | IdentityEntry;

export interface IdentityTimelineItem {
  date: string;
  title: string;
  desc?: string;
  detail?: string[];  // 该时间节点的详细介绍（点击后弹窗展示）
}
export interface IdentityWork {
  name: string;
  desc?: string;
  meta?: string;
  detail?: string[];  // 作品详细介绍（点击后弹窗展示）
  href?: string;      // 相关页面链接（配置后弹窗内可直接打开）
}
export interface Identity {
  name: string;
  slug: string;          // 独立档案页 URL 标识（英文，稳定不变）
  avatar: string;
  role: string;
  tagline: string;
  tags: string[];
  accent: string;
  detail: string[];
  keywords?: IdentityKeyword[];       // 身份关键词（缺省用 tags）
  intro?: string[];                   // 介绍（缺省用 detail）
  timeline?: IdentityTimelineItem[];  // 时间轴
  works?: IdentityWork[];             // 主要作品
  related?: IdentityRelated[];        // 有关条目
  annex?: IdentityRelated[];          // 附属条目
}

export const identities: Identity[] = [
  {
    name: "至不渝", slug: "original", avatar: "🖤", role: "本我 · ORIGINAL",
    tagline: "不在台上、不在镜头里的那个，平时的我。",
    tags: ["本人", "日常"], accent: "#22d3ee",
    detail: ["本我档案暂未接入。", "这里将记录台下与镜头之外的日常片段。"],
  },
  {
    name: "蟹柳老祖", slug: "creator", avatar: "⚡", role: "创作者 · CREATOR",
    tagline: "江郎才尽",
    tags: ["创作", "技术"], accent: "#a78bfa",
    detail: ["江郎才尽"],
    intro: ["江郎才尽"],
  },
  {
    name: "旅人", slug: "wanderer", avatar: "🧭", role: "远行者 · WANDERER",
    tagline: "在路上，去看没见过的边界。",
    tags: ["旅行", "远方"], accent: "#fbbf24",
    detail: ["旅人档案暂未接入。", "这里将收藏路上的风景与坐标。"],
  },
  {
    name: "小说爱好者", slug: "reader", avatar: "📖", role: "阅读者 · READER",
    tagline: "在文字里，住进别人的世界。",
    tags: ["阅读", "小说"], accent: "#f472b6",
    detail: ["阅读书单暂未接入。", "这里将记录读过的小说与那些放不下的故事。"],
  },
  {
    name: "桌游爱好者", slug: "gamer", avatar: "🎲", role: "玩家 · GAMER",
    tagline: "一桌一方天地，回合之间见真章。",
    tags: ["桌游", "策略"], accent: "#34d399",
    detail: ["桌游记录暂未接入。", "这里将记录玩过的桌游与那些难忘的局面。"],
  },
  {
    name: "摇滚发烧迷", slug: "listener", avatar: "🎸", role: "听众 · LISTENER",
    tagline: "把音量拧大，让鼓点替我说话。",
    tags: ["摇滚", "音乐"], accent: "#ef4444",
    detail: ["音乐清单暂未接入。", "这里将收藏那些反复循环的摇滚现场与唱片。"],
  },
  {
    name: "道系青年", slug: "taoist", avatar: "☯️", role: "修行者 · TAOIST",
    tagline: "道法自然，顺其自然，然后随心所欲。",
    tags: ["道家", "随缘"], accent: "#60a5fa",
    detail: ["道系档案暂未接入。", "这里将记录关于道家文化与生活态度的点滴。"],
  },
];

// ============ 职业档案 ============
export const career = {
  name: "职业档案", avatar: "💼", role: "PROFESSION · 事业线",
  tagline: "暂未接入",
  tags: ["职业"], accent: "#22d3ee",
  detail: ["当前职业信息暂未接入。", "等我把这一栏补上，再请你来看。"],
};

// ============ 成就墙 ============
export type TrophyTier = "bronze" | "silver" | "diamond" | "legendary";

export interface Achievement {
  name: string;
  description: string;
  icon: string;
  done: boolean;
  date?: string;
  progress?: string;
  detail?: string[];
  tier?: TrophyTier; // 奖杯级别（未填默认黄铜）
}

// 四种奖杯级别的外观元信息
export const trophyTierInfo: Record<TrophyTier, {
  label: string; en: string; color: string; glow: string; rank: number;
}> = {
  bronze:    { label: "黄铜",   en: "BRONZE",    color: "#c9855a", glow: "#ff9d5c", rank: 1 },
  silver:    { label: "白银",   en: "SILVER",    color: "#c8d6ea", glow: "#e8f4ff", rank: 2 },
  diamond:   { label: "钻石",   en: "DIAMOND",   color: "#67e8f9", glow: "#22d3ee", rank: 3 },
  legendary: { label: "顶级",   en: "LEGENDARY", color: "#ffd76a", glow: "#ffb020", rank: 4 },
};

export interface AchievementGroup {
  name: string;
  subtitle: string;
  icon: string;
  achievements: Achievement[];
}

export const achievementGroups: AchievementGroup[] = [
  {
    name: "建造", subtitle: "把东西从没有变成有", icon: "🏗️",
    achievements: [
      { name: "赛博基建", description: "上线自己的编年史网站", icon: "🌐", done: true, date: "2026.12.01", tier: "legendary", detail: ["把这座霓虹编年史从零搭起来，是一枚值得点亮的徽章。"] },
      { name: "照片墙", description: "建立第一面照片墙", icon: "🖼️", done: true, tier: "silver" },
      { name: "留言板", description: "上线访客留言板", icon: "💬", done: true, date: "2026.12.02", tier: "silver" },
    ],
  },
  {
    name: "作品", subtitle: "写下来、录下来、发出去", icon: "✍️",
    achievements: [
      { name: "百篇", description: "写满一百篇文字", icon: "📚", done: false, progress: "23 / 100", tier: "diamond" },
      { name: "开篇", description: "发表第一篇文章", icon: "📝", done: true, date: "2023.06.14", tier: "bronze" },
      { name: "桌游", description: "桌游", icon: "🎲", done: true, date: "2023.02.09", tier: "silver" },
    ],
  },
  {
    name: "现场", subtitle: "真实发生过的相遇", icon: "🎤",
    achievements: [
      { name: "回声", description: "收到第一条陌生人的留言", icon: "💬", done: true, date: "2026.12.02", tier: "silver" },
      { name: "见面", description: "和网友在线下见一面", icon: "🤝", done: false, tier: "bronze" },
      { name: "手写", description: "把手写信收进档案馆", icon: "✉️", done: false, tier: "silver" },
    ],
  },
  {
    name: "远行", subtitle: "走出去，看见别的边界", icon: "🧭",
    achievements: [
      { name: "流浪边界", description: "独自去没有攻略的远方", icon: "🗺️", done: true, date: "2025.08.14", tier: "diamond" },
      { name: "登顶时刻", description: "登顶高山或站上悬崖", icon: "⛰️", done: true, date: "2022.01.31", tier: "silver" },
      { name: "昼夜交替", description: "为一次日出熬个通宵", icon: "🌅", done: true, date: "2023.01.13", tier: "bronze" },
      { name: "异乡除夕", description: "在陌生城市过一次年", icon: "🏮", done: true, date: "2024.03.24", tier: "silver" },
    ],
  },
  {
    // 隐藏分组不再放置占位徽章，仅保留成就墙自动追加的「输入密钥」入口。
    name: "隐藏", subtitle: "需密钥解锁查看", icon: "🔒",
    achievements: [],
  },
];

// ============ 隐藏成就（密钥解锁后展示）============
export interface HiddenAchievement {
  name: string;
  icon: string;
  detail: string;
}

export const hiddenAchievements: HiddenAchievement[] = [
  { name: "初恋", icon: "💗", detail: "更多细节暂未接入。" },
  { name: "离家出走", icon: "🚶", detail: "更多细节暂未接入。" },
  { name: "我的道士旅途", icon: "☯️", detail: "更多细节暂未接入。" },
  { name: "精神病人的自救", icon: "🧠", detail: "" },
];

// 隐藏成就页访问密钥
export const SECRET_CODE = "080509";

// ============ 人格扑克牌 ============
export interface Personality {
  card: string;        // 牌面：K / Q / A / J / 大王 / 小王
  suit: string;        // 花色符号
  name: string;        // 人格名字
  color: "red" | "black" | "joker";
  role?: string;       // 身份定位（如"现用主要身份"）
  origin?: string;     // 名称来历
  detail: string[];    // 人格介绍
  signature?: string;  // 一句话签名
  easterEgg?: boolean; // 小王彩蛋
}

export const personalities: Personality[] = [
  {
    card: "K", suit: "♠", name: "至不渝", color: "black",
    role: "现用主要身份",
    detail: ["各平台游戏社交账号同名，使用时间最久的名称。"],
    signature: "至死不渝还没死呢……",
  },
  {
    card: "Q", suit: "♥", name: "花田岚", color: "red",
    role: "专属名称",
    detail: ["QQ、金铲铲等专属名称，自家 OC 曾用名。"],
    signature: "3-2拉7，4-2拉8 速转84盗宗",
  },
  {
    card: "A", suit: "♠", name: "文照澜", color: "black",
    role: "快递专用名",
    detail: ["快递专用名，灵感自游戏《未来人生》，游戏里第一代主角丈夫。"],
    signature: "沉默是你的主色调",
  },
  {
    card: "J", suit: "♦", name: "蟹柳老祖", color: "red",
    role: "写作用名",
    detail: ["写作用名，因笔下角色名为谢柳，而且本人爱吃蟹柳，此名诞生。"],
    signature: "江郎才尽",
  },
  {
    card: "大王", suit: "★", name: "爱别离", color: "joker",
    role: "QQ 小号用名",
    detail: ["QQ 小号用名，灵感来自《蛊真人》三转爱生离。"],
    signature: "万般皆是我",
  },
  { card: "小王", suit: "★", name: "???", color: "joker", detail: [], easterEgg: true },
];

// ============ 消消乐关卡配置 ============
export interface GameLevel {
  level: number;
  name: string;
  rows: number;
  cols: number;
  types: number;   // 图案种类数
  target: number;  // 目标分数
  time: number;    // 限时（秒）
}

export const gameLevels: GameLevel[] = [
  { level: 1, name: "初始化", rows: 6, cols: 6, types: 5, target: 300, time: 90 },
  { level: 2, name: "数据流", rows: 6, cols: 6, types: 5, target: 400, time: 90 },
  { level: 3, name: "深红协议", rows: 7, cols: 7, types: 5, target: 500, time: 90 },
  { level: 4, name: "深蓝矩阵", rows: 7, cols: 7, types: 5, target: 600, time: 85 },
  { level: 5, name: "最高权限", rows: 7, cols: 7, types: 5, target: 700, time: 85 },
];

// 游戏图案（5 种固定元素：红三角 / 绿正方 / 黄闪电 / 紫太极 / 蓝方形）
export const gameSymbols = ["▲", "■", "⚡", "☯", "◆"];

// ============ 更新日志 ============
// 版本号规则（从 v0.001 起，每改动一次变更一次）：
//   · 每次改动          → 最后一位小数 +1
//   · 每累计 5 次改动   → 小数点后一位 +1
//   · 每累计 10 次改动  → 个位数 +1
// 格式：v{个位数}.{小数点后一位}0{最后一位小数}，中间位为固定占位。
// 只要往 changelog 追加一条，版本号即自动生成，无需手填。
export function versionFor(n: number): string {
  const ones = Math.floor(n / 10);
  const tenth = Math.floor(n / 5);
  const last = n % 10;
  return `v${ones}.${tenth}0${last}`;
}

export type ChangeTag = "站点" | "部署" | "视觉" | "交互" | "内容" | "游戏" | "彩蛋" | "音乐";

export interface ChangeLog {
  date: string;
  title: string;
  desc: string;
  tag: ChangeTag;
}

// 按仓库提交历史整理合并的功能批次（时间正序），最新一条即当前版本。
export const changelog: ChangeLog[] = [
  { date: "2026.11.30", tag: "站点", title: "立项建站", desc: "以 Next.js + 单一数据文件搭建「个人编年史」，居中开篇，写入昵称「至不渝」、姓名「至不渝」、签名「盼此生，至不渝」。" },
  { date: "2026.11.30", tag: "部署", title: "部署上线", desc: "适配静态导出、创建公开仓库并接入 GitHub Pages 自动部署工作流，站点正式公网可访问。" },
  { date: "2026.12.01", tag: "视觉", title: "未来霓虹主题", desc: "暗色网格背景、发光与扫描线，确定站点标题、主题色与红蓝/深红/深蓝氛围基调。" },
  { date: "2026.12.01", tag: "站点", title: "数据结构重构", desc: "把身份、成就、事件按分类收拢进统一数据文件，日常维护只改一处。" },
  { date: "2026.12.01", tag: "站点", title: "顶部导航栏", desc: "加入分区锚点导航，快速跳转各内容区块。" },
  { date: "2026.12.01", tag: "站点", title: "首屏统计", desc: "Hero 增加时间跨度、铭记时刻、身份面具、成就解锁四项统计。" },
  { date: "2026.12.01", tag: "站点", title: "身份卡牌区", desc: "新增身份卡牌区块，展示同一个我的不同面向。" },
  { date: "2026.12.01", tag: "站点", title: "时间轴编号列表", desc: "最新动态改为按时间倒序的编号列表。" },
  { date: "2026.12.01", tag: "站点", title: "成就墙", desc: "新增分组成就墙与完成度进度环。" },
  { date: "2026.12.01", tag: "站点", title: "整页组装", desc: "把各区块组装为完整的霓虹版首页。" },
  { date: "2026.12.01", tag: "内容", title: "内容重构与占位", desc: "调整为 7 张身份卡，加入职业档案、隐藏成就与密钥 080509；删除未告知的经历，动态改为「暂未接入」，不编造信息。" },
  { date: "2026.12.01", tag: "视觉", title: "霓虹风格强化", desc: "强化红蓝 / 深红 / 深蓝霓虹、开篇居中与弹窗样式。" },
  { date: "2026.12.01", tag: "视觉", title: "电缆装饰层", desc: "加入全局科技电缆与霓虹节点光。" },
  { date: "2026.12.01", tag: "站点", title: "职业档案区", desc: "新增事业线区块与档案详情。" },
  { date: "2026.12.01", tag: "交互", title: "全站联动弹窗", desc: "身份卡牌、成就、职业、动态均可点击查看通用详情弹窗。" },
  { date: "2026.12.01", tag: "交互", title: "隐藏成就密钥页", desc: "新增独立 /secret 页面，错误提示「警告:您未获得最高权限」，密钥正确方可进入。" },
  { date: "2026.12.01", tag: "交互", title: "成就密钥验证", desc: "成就墙接入密钥弹窗与校验逻辑。" },
  { date: "2026.12.01", tag: "内容", title: "空数据适配", desc: "统计与区块适配空数据，保持占位而不填充虚构内容。" },
  { date: "2026.12.01", tag: "内容", title: "人格与游戏数据", desc: "加入六张人格牌、五关游戏配置，隐藏成就新增「精神病人的自救」。" },
  { date: "2026.12.01", tag: "游戏", title: "消消乐小游戏", desc: "接入五关三消，通关后展示隐藏成就访问密钥。" },
  { date: "2026.12.01", tag: "彩蛋", title: "人格扑克牌阵", desc: "六张牌由一摞展开为一字排开，点击启动动画；小王触发「第五人格启动」彩蛋。" },
  { date: "2026.12.01", tag: "交互", title: "入口与联动补全", desc: "导航与区块加入人格、游戏入口；支持不可关闭弹窗；隐藏成就卡片可点击。" },
  { date: "2026.12.01", tag: "视觉", title: "游戏配色三色", desc: "消消乐图标与格子先改为红、蓝、黄三色霓虹。" },
  { date: "2026.12.01", tag: "游戏", title: "降低难度与五元素", desc: "五关固定五种图标：红三角、绿正方、黄闪电、紫太极、蓝方；下调通关目标分数。" },
  { date: "2026.12.01", tag: "部署", title: "basePath 注入", desc: "注入客户端资源路径，保证子路径部署下音频等资源正常加载。" },
  { date: "2026.12.01", tag: "音乐", title: "右上角播放器", desc: "新增霓虹唱片按钮，点击播放 / 暂停。" },
  { date: "2026.12.01", tag: "音乐", title: "接入《Forever》", desc: "加入 The Little Dippers《Forever》作为站点背景音乐。" },
  { date: "2026.12.01", tag: "音乐", title: "替换为完整版", desc: "用上传的 FLAC 转换为完整 MP3（2:19）替换试听片段。" },
  { date: "2026.12.01", tag: "音乐", title: "全局续播交互", desc: "播放器移至全局：点唱片暂停、点页面别处继续并收起信息卡，任何界面不手动暂停都不中断。" },
  { date: "2026.12.02", tag: "彩蛋", title: "粒子溶解彩蛋", desc: "三击页脚「个人编年史」，全页文字化作霓虹粒子按物理下落堆积；中央监控电子眼眨眼，双击闭眼还原页面。" },
  { date: "2026.12.02", tag: "站点", title: "霓虹奖杯架", desc: "成就墙新增入口，独立页面以黄铜 / 白银 / 钻石 / 顶级四种奖杯陈列全部成就，点击弹出详情。" },
  { date: "2026.12.02", tag: "内容", title: "人格牌阵补全", desc: "补全 K / Q / A / J / 大王 五张牌的身份定位、介绍与一句话签名。" },
  { date: "2026.12.02", tag: "站点", title: "更新日志页面", desc: "新增「更新日志」入口与独立页面，建立从 v0.001 起、每次改动自动递增的版本号体系。" },
  { date: "2026.12.02", tag: "内容", title: "设置个人头像", desc: "首屏开篇新增个人头像，配旋转霓虹环与圆形裁剪，接入上传的图片资源。" },
  { date: "2026.12.02", tag: "内容", title: "首页统计数值", desc: "按指定值固定显示：时间跨度 18 年、铭记时刻 5 件；两项均支持改为自动从动态数据计算。" },
  { date: "2026.12.02", tag: "内容", title: "成就墙状态调整", desc: "「赛博基建」解锁日期改为 2026.12.01；「照片墙」调整为已解锁状态。" },
  { date: "2026.12.02", tag: "站点", title: "赛博留言墙", desc: "新增留言墙区块：可匿名或署名留言，云端共享、本地兜底与静态种子三重保障；随机生成赛博朋克 / 电子 / 未来 / 像素四种风格像素头像，导航加入口。" },
  { date: "2026.12.02", tag: "内容", title: "成就区域精简与校准", desc: "删除「长跑」分组；「作品」移除「第一段旋律」「开源」、新增「桌游」(2023.02.09)，「开篇」时间改为 2023.06.14；「远行」中「流浪边界」改为 2025.08.14、「昼夜交替」解锁于 2023.01.13。" },
  { date: "2026.12.02", tag: "内容", title: "新增「音乐发烧友」奖杯", desc: "奖杯架新增「音乐发烧友」，介绍「网易云注册满1000天」；仅在奖杯架展示，不改动首页成就墙分组。" },
  { date: "2026.12.02", tag: "音乐", title: "播放器改为手动触发", desc: "取消点页面别处续播与自动播放，仅点击右上角唱片播放 / 暂停；「更新日志」页面进入时自动播放，其他页面不自动播放。" },
  { date: "2026.12.02", tag: "视觉", title: "留言墙像素图标", desc: "随机噪点头像改为预设的未来风像素图案（机器人、星球、山月、城市、火箭等小物件与风景），按 seed 确定性分配并保留四套霓虹配色。" },
  { date: "2026.12.02", tag: "内容", title: "成就墙精简与校准", desc: "删除「推倒重来」「登台」「一万行」及隐藏分组的三个 ??? 占位（仅保留密钥解锁入口）；「回声」解锁日期改为 2026.12.02；「建造」新增「留言板」成就，解锁于 2026.12.02。" },
  { date: "2026.12.02", tag: "站点", title: "奖杯架与成就墙同步", desc: "奖杯架完全以首页成就墙数据为准生成，移除仅陈列于奖杯架的专属奖杯（音乐发烧友等），主页删掉的奖杯同步移除。" },
  { date: "2026.12.02", tag: "交互", title: "身份卡牌独立档案页", desc: "七张身份卡由弹窗改为点击进入各自独立页面，每页含身份关键词、介绍、主要作品、时间轴、有关条目与附属条目等板块，并提供身份间互相切换的联动入口；未提供的内容留「暂未接入」占位。" },
  { date: "2026.12.02", tag: "交互", title: "身份档案条目联动", desc: "身份关键词、主要作品、有关条目 / 附属条目点击后打开条目详情视图（可配置相关页面链接直接跳转）；时间轴移到页面最下方，每个时间节点点击后弹出详细介绍对话框。数据层预留 detail / href 字段，未提供的信息仍显示「暂未接入」。" },
  { date: "2026.12.02", tag: "站点", title: "霓虹藏馆与站点目录", desc: "全站姓名统一显示为「至不渝」，第二张创作者身份卡改为「蟹柳老祖」并同步档案页，介绍改为「江郎才尽」；新增仅可从目录进入的霓虹藏馆，含废土 / 赛博朋克藏品、点击详情、长按拖动换位与监控摄像头红光；首页左上角品牌文字改为赛博朋克目录，新增「关于本站」区块对应目录条目。" },
  { date: "2026.12.02", tag: "交互", title: "藏馆滚动与拖拽分离", desc: "修复手指按在藏品上无法上下滑动页面的问题：藏品不再禁用浏览器原生滚动，改为 pan-y 放行纵向手势；拖拽按输入方式分流，鼠标走 Pointer 事件、触屏走非 passive Touch 事件，且仅在长按约 0.35 秒激活后才拦截滚动。长按前任何超过容差的移动都会取消拖拽候选，因此平时上下滑动完全不受影响，藏品位置仍只有长按拖动才会改变。" },
  { date: "2026.12.02", tag: "交互", title: "藏馆统计弹窗与摄像头彩蛋", desc: "「藏品总数 / 废土 / 赛博朋克 / 混合改造」四张统计卡片改为可点击按钮，点击弹出该统计的口径说明与「暂未接入」占位；左上角监控摄像头连续点击两次后电线断裂、带重力与回弹掉落至页面底部，指示灯熄灭并显示 OFFLINE / 信号中断，顶部保留断线线头与火花，再次点击可重新挂载。摄像头仅本体可点击，不影响页面上下滑动与藏品长按拖拽。" },
  { date: "2026.12.02", tag: "站点", title: "站内检索与搜索历史", desc: "首页新增赛博朋克霓虹检索终端：输入关键词实时匹配身份卡牌与独立档案页、人格牌、职业档案、成就、消消乐关卡、霓虹藏馆藏品、更新日志、最新动态与各板块入口，结果可点击直达对应位置；检索面板下方保留最近五次搜索历史，保存在本机、同词去重、可点击重搜与清空。需要密钥解锁的隐藏成就、隐藏页及相关内容不纳入索引，公开日志中涉及密钥的文字已脱敏。" },
  { date: "2026.12.02", tag: "内容", title: "友站链接与远行成就解锁", desc: "「关于本站」新增友情站点「我的编年史」（sink.shanxiaoxia.cn），整张卡片可在新标签页跳转，并附依据友站公开页面撰写的客观介绍；友站同步纳入站内检索索引。「远行」分组的「登顶时刻」解锁于 2022.01.31、「异乡除夕」解锁于 2024.03.24，奖杯架以首页成就数据为准同步点亮这两座白银奖杯，已点亮数由 8 枚增至 10 枚（共 13 枚）。" },
  { date: "2026.12.02", tag: "站点", title: "博客归档页面", desc: "新增独立 /blog 页面用于收录随笔与日记：按日期自动排序（可在由晚到早 / 由早到晚间切换）、按类型筛选（全部 / 随笔 / 日记）、按年份分组，点击任意一篇弹出全文。内容由 data/blog.ts 单一文件维护，当前暂无记录，页面显示「暂未接入」占位，不编造任何随笔或日记；目录、顶部导航、页脚、站内检索与「关于本站」档案状态均已加入博客入口与统计。" },
  { date: "2026.12.02", tag: "视觉", title: "系统感知层：频谱 / 庆祝 / 状态 / 拖尾 / 字幕 / 仪表盘", desc: "新增六项赛博交互：右上角唱片旁接入 Web Audio 实时音频频谱（红→蓝霓虹柱，随《Forever》跳动、暂停回落待机）；已解锁成就增加滚动入场的点亮流光与点击时的爆闪、光环扩散、粒子迸发与底部「已点亮」提示条，弹窗内附 UNLOCKED 印章；留言墙新增状态灯面板，展示云端链路、已接收信号、本机来访（明确标注仅统计当前浏览器，不冒充全站访客数）与最近同步时间；全站新增鼠标霓虹拖尾（手机端改为点击处爆发粒子）；页面切换时显示终端风格「数据加载中」字幕；首页新增站点状态仪表盘，以环形进度与九项真实数据格展示版本、改动、成就、身份、人格、关卡、藏品、随笔、留言与友情站点。所有数字取自数据文件与云端信箱，未接入内容按 0 显示，不编造。目录新增第 12 项「站点状态」，同步纳入站内检索。" },
  { date: "2026.12.02", tag: "站点", title: "精简系统感知层", desc: "按反馈移除播放器旁的实时音频频谱、全站霓虹拖尾（含手机端点击粒子）与页面切换时的「数据加载中」字幕：清理对应的 Web Audio 分析、Canvas 绘制、内联脚本与遮罩层，页面切换不再出现字幕。右上角唱片播放 / 暂停、更新日志页自动播放、成就点亮庆祝、留言墙状态灯与站点状态仪表盘全部保留原有行为，站点其他功能不受影响。" },
  { date: "2026.12.02", tag: "交互", title: "目录改为可上下滑动", desc: "站点目录不再把 12 个入口一次铺满整页：面板限制最大高度（桌面约半屏、手机不到半屏），标题栏与底部状态栏固定，入口列表收进独立纵向滚动区，支持鼠标滚轮、键盘方向键与手指上下滑动；加入细霓虹滚动条、上下滑动提示与滚动边界隔离，滑动目录不会带动页面本身。12 个入口内容与顺序不变。" },
];
