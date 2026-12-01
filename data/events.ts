// ============================================================
//  个人编年史 · 数据文件（未来霓虹版）
//  日常维护只改这一个文件：
//    1. profile       —— 个人信息
//    2. identities    —— 身份卡牌（马甲/多面身份）
//    3. events        —— 时间轴动态
//    4. achievementGroups —— 成就墙（分组徽章）
//  日期格式："2015" / "2015-06" / "2015-06-18"，越精确排序越准
// ============================================================

export const profile = {
  name: "李冠峤",
  nickname: "至不渝",
  title: "个人编年史",
  motto: "盼此生，至不渝",
  description: "把我在不同身份下做过的事、写过的话，按时间线摊开在这里。公开阅读，无需登录。",
  avatar: "",
  links: [
    { label: "GitHub", url: "https://github.com/lihuowang2024" },
  ],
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
}

export const events: ChronicleEvent[] = [
  // ↓↓↓ 示例数据，替换成你自己的经历 ↓↓↓
  { date: "1998-06", title: "出生", description: "故事从这里开始。", category: "milestone", identity: "李冠峤", highlight: true },
  { date: "2004-09", title: "进入小学", description: "第一天背着书包走进校门。", category: "study", identity: "李冠峤" },
  { date: "2016-06", title: "高考", description: "人生第一次大考。", category: "milestone", identity: "李冠峤", highlight: true },
  { date: "2016-09", title: "进入大学", description: "计算机科学与技术专业，打开了新世界。", category: "study", identity: "李冠峤" },
  { date: "2017-07", title: "第一次独自旅行", description: "一个人去了大理，看了洱海的日出。", category: "travel", identity: "旅人", location: "云南 · 大理" },
  { date: "2019-03", title: "开始写技术博客", description: "记录学习笔记，坚持至今。", category: "creation", identity: "至不渝" },
  { date: "2020-06", title: "大学毕业", description: "四年时光，告一段落。", category: "milestone", identity: "李冠峤", highlight: true },
  { date: "2020-07", title: "第一份工作", description: "加入一家互联网公司，成为前端工程师。", category: "career", identity: "李冠峤", location: "上海" },
  { date: "2022-05", title: "川西自驾", description: "318 国道，雪山与星空。", category: "travel", identity: "旅人", location: "四川 · 川西" },
  { date: "2023-08", title: "开源第一个项目", description: "一个小组件库，收到了第一个 star。", category: "creation", identity: "至不渝", highlight: true },
  { date: "2024-03", title: "发布第一首歌", description: "把写给自己的旋律，第一次分享出去。", category: "music", identity: "夜航星" },
  { date: "2025-01", title: "开始做个人网站", description: "把这些年记录下来，就是你正在看的这个页面。", category: "creation", identity: "至不渝", highlight: true },
  // ↑↑↑ 示例数据结束 ↑↑↑
];

// ============ 身份卡牌（马甲 / 多面身份）============
export interface Identity {
  name: string;
  avatar: string;       // emoji 或头像 URL
  role: string;         // 一句话定位
  description: string;  // 简介
  period: string;       // 时间跨度，如 "2020 — 至今"
  eventCount: string;   // 纪事数量描述
  tags: string[];       // 标签
  accent: string;       // 主题色
}

export const identities: Identity[] = [
  { name: "李冠峤", avatar: "🖤", role: "本我", description: "不在台上、不在镜头里的那个，平时的我。", period: "1998 — 至今", eventCount: "12 条纪事", tags: ["本人", "日常"], accent: "#22d3ee" },
  { name: "至不渝", avatar: "⚡", role: "创作者", description: "把想法写成代码、写成文字的那个我。", period: "2019 — 至今", eventCount: "6 条纪事", tags: ["创作", "技术"], accent: "#a78bfa" },
  { name: "旅人", avatar: "🧭", role: "远行者", description: "在路上，去看没见过的边界。", period: "2017 — 至今", eventCount: "4 条纪事", tags: ["旅行", "摄影"], accent: "#fbbf24" },
  { name: "夜航星", avatar: "🌙", role: "音乐人", description: "深夜里写旋律，把心事哼成歌。", period: "2024 — 至今", eventCount: "2 条纪事", tags: ["音乐", "夜晚"], accent: "#f472b6" },
];

// ============ 成就墙（分组徽章）============
export interface Achievement {
  name: string;
  description: string;
  icon: string;         // emoji 图标
  done: boolean;
  date?: string;        // 完成日期
  progress?: string;    // 进度描述，如 "68 / 100"
}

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
      { name: "赛博基建", description: "上线自己的编年史网站", icon: "🌐", done: true, date: "2025.01.01" },
      { name: "推倒重来", description: "把整站拆掉重搭一次", icon: "♻️", done: false },
      { name: "照片墙", description: "建立第一面照片墙", icon: "🖼️", done: false },
    ],
  },
  {
    name: "作品", subtitle: "写下来、录下来、发出去", icon: "✍️",
    achievements: [
      { name: "第一段旋律", description: "发布第一首原创作品", icon: "🎵", done: true, date: "2024.03.15" },
      { name: "百篇", description: "写满一百篇文字", icon: "📚", done: false, progress: "23 / 100" },
      { name: "开篇", description: "发表第一篇文章", icon: "📝", done: true, date: "2019.03.10" },
      { name: "开源", description: "发布第一个开源项目", icon: "💾", done: true, date: "2023.08.20" },
      { name: "一万行", description: "累计写下一万行代码", icon: "⌨️", done: false, progress: "6400 / 10000" },
    ],
  },
  {
    name: "现场", subtitle: "真实发生过的相遇", icon: "🎤",
    achievements: [
      { name: "登台", description: "完成第一场线下演出", icon: "🎤", done: false },
      { name: "回声", description: "收到第一条陌生人的留言", icon: "💬", done: true, date: "2025.02.14" },
      { name: "见面", description: "和网友在线下见一面", icon: "🤝", done: false },
      { name: "手写", description: "把手写信收进档案馆", icon: "✉️", done: false },
    ],
  },
  {
    name: "远行", subtitle: "走出去，看见别的边界", icon: "🧭",
    achievements: [
      { name: "流浪边界", description: "独自去没有攻略的远方", icon: "🗺️", done: true, date: "2017.07.20" },
      { name: "登顶时刻", description: "登顶高山或站上悬崖", icon: "⛰️", done: false },
      { name: "昼夜交替", description: "为一次日出熬个通宵", icon: "🌅", done: false },
      { name: "异乡除夕", description: "在陌生城市过一次年", icon: "🏮", done: false },
    ],
  },
  {
    name: "长跑", subtitle: "和时间比谁更耐心", icon: "⏳",
    achievements: [
      { name: "刻度", description: "时间轴写满五十条", icon: "📅", done: false, progress: "12 / 50" },
      { name: "三十天", description: "连续更新三十天", icon: "🔥", done: false, progress: "8 / 30" },
      { name: "十年", description: "持续更新满十年", icon: "🏆", done: false },
    ],
  },
  {
    name: "隐藏", subtitle: "不告诉你", icon: "🔒",
    achievements: [
      { name: "???", description: "尚未公开", icon: "❔", done: false },
      { name: "???", description: "尚未公开", icon: "❔", done: false },
      { name: "???", description: "尚未公开", icon: "❔", done: false },
    ],
  },
];
