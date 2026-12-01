# 个人编年史 · 时光长廊

暗色科技感的时间轴网站，基于 **Next.js 15 + TypeScript**，零配置部署到 Vercel。

## ✨ 功能

- 垂直发光时间轴，按年份分组（新 → 旧）
- 类别筛选：人生大事 / 学业 / 事业 / 旅行 / 创作 / 其他
- 首屏数据统计（时间跨度、事件数、篇章数）
- 重要事件高亮标记、地点标注
- 移动端自适应，遵循 `prefers-reduced-motion` 无障碍规范

## 📝 日常维护（只改一个文件）

编辑 `data/events.ts`：

```ts
// 1. 改个人信息
export const profile = {
  name: "你的名字",
  motto: "一句话签名",
  links: [{ label: "GitHub", url: "..." }],
};

// 2. 增删改事件（日期越精确排序越准）
{ date: "2025-01", title: "事件标题", description: "描述", category: "career", location: "上海", highlight: true }
```

改完提交推送到 GitHub，Vercel 会自动重新部署。

## 🚀 部署到 Vercel

1. 在 GitHub 新建仓库，推送本项目：

   ```bash
   git init && git add -A && git commit -m "init: 个人编年史"
   git remote add origin https://github.com/<你的用户名>/personal-chronicle.git
   git push -u origin main
   ```

2. 打开 [vercel.com/new](https://vercel.com/new)，用 GitHub 登录，
   导入 `personal-chronicle` 仓库 → 直接点 **Deploy**（无需任何配置）。
3. 部署完成获得 `https://personal-chronicle.vercel.app` 域名，之后每次 `git push` 自动更新。

> 想绑定自己的域名？在 Vercel 项目 Settings → Domains 中添加即可。

## 💻 本地开发

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # 生产构建
```
