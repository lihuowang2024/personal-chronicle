// ============================================================
//  个人编年史 · 数据文件
//  你日常只需要修改这个文件：
//    1. 修改 profile 里的个人信息
//    2. 在 events 数组中增删改事件
//    3. 日期格式支持 "2015" / "2015-06" / "2015-06-18"，越精确排序越准
// ============================================================

export const profile = {
  name: "李冠峤",
  nickname: "至不渝",
  title: "个人编年史",
  motto: "盼此生，至不渝",
  // 头像可选，留空则显示首字母徽标；填相对路径如 "/avatar.jpg"（放 public 目录）
  avatar: "",
  // 底部可放的社交链接（不需要的可删掉）
  links: [
    { label: "GitHub", url: "https://github.com/yourname" },
    { label: "邮箱", url: "mailto:you@example.com" },
  ],
};

// 类别定义：label 为显示名，color 为霓虹主题色
export const categories = {
  milestone: { label: "人生大事", color: "#f472b6" },
  study:     { label: "学业",     color: "#60a5fa" },
  career:    { label: "事业",     color: "#34d399" },
  travel:    { label: "旅行",     color: "#fbbf24" },
  creation:  { label: "创作",     color: "#a78bfa" },
  other:     { label: "其他",     color: "#22d3ee" },
} as const;

export type CategoryKey = keyof typeof categories;

export interface ChronicleEvent {
  /** 日期："2015" / "2015-06" / "2015-06-18" */
  date: string;
  /** 事件标题 */
  title: string;
  /** 事件描述（可空） */
  description?: string;
  /** 类别，取 categories 中的 key */
  category: CategoryKey;
  /** 地点（可空） */
  location?: string;
  /** 是否为重要节点（会在时间轴上加光晕标记） */
  highlight?: boolean;
}

export const events: ChronicleEvent[] = [
  // ↓↓↓ 示例数据，替换成你自己的经历 ↓↓↓
  { date: "1998-06", title: "出生", description: "故事从这里开始。", category: "milestone", highlight: true },
  { date: "2004-09", title: "进入小学", description: "第一天背着书包走进校门。", category: "study" },
  { date: "2010-09", title: "升入初中", description: "开始住校，学会独立。", category: "study" },
  { date: "2013-09", title: "升入高中", description: "三年刷题岁月，也认识了最好的朋友。", category: "study" },
  { date: "2016-06", title: "高考", description: "人生第一次大考。", category: "milestone", highlight: true },
  { date: "2016-09", title: "进入大学", description: "计算机科学与技术专业，打开了新世界。", category: "study" },
  { date: "2017-07", title: "第一次独自旅行", description: "一个人去了大理，看了洱海的日出。", category: "travel", location: "云南 · 大理" },
  { date: "2019-03", title: "开始写技术博客", description: "记录学习笔记，坚持至今。", category: "creation" },
  { date: "2020-06", title: "大学毕业", description: "四年时光，告一段落。", category: "milestone", highlight: true },
  { date: "2020-07", title: "第一份工作", description: "加入一家互联网公司，成为前端工程师。", category: "career", location: "上海" },
  { date: "2021-10", title: "第一次技术分享", description: "在公司内部做了关于性能优化的分享。", category: "career" },
  { date: "2022-05", title: "川西自驾", description: "318 国道，雪山与星空。", category: "travel", location: "四川 · 川西" },
  { date: "2023-08", title: "开源第一个项目", description: "一个小组件库，收到了第一个 star。", category: "creation", highlight: true },
  { date: "2024-03", title: "晋升高级工程师", description: "努力被看见了。", category: "career" },
  { date: "2025-01", title: "开始做个人网站", description: "把这些年记录下来，就是你正在看的这个页面。", category: "creation" },
  // ↑↑↑ 示例数据结束 ↑↑↑
];
