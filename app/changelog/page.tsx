import Link from "next/link";
import { changelog, versionFor, type ChangeTag } from "@/data/events";

const tagColor: Record<ChangeTag, string> = {
  "站点": "#22d3ee", "部署": "#60a5fa", "视觉": "#a78bfa", "交互": "#f472b6",
  "内容": "#34d399", "游戏": "#fbbf24", "彩蛋": "#ef4444", "音乐": "#ff8ac2",
};

export const metadata = {
  title: "更新日志 · 至不渝的个人编年史",
  description: "从 v0.001 起，每一次改动都被记下。",
};

export default function ChangelogPage() {
  const total = changelog.length;
  const current = versionFor(total);

  return (
    <main className="log-page">
      <div className="trophy-grid-bg" />
      <div className="trophy-cable tc-a" />
      <div className="trophy-cable tc-b" />
      <div className="trophy-cable tc-c" />

      <div className="container log-inner">
        <Link href="/" className="trophy-back">← 返回编年史</Link>

        <header className="log-header">
          <div className="trophy-badge">// CHANGELOG · 版本演进记录</div>
          <h1 className="trophy-title">更新<span>日志</span></h1>
          <p className="trophy-sub">每一次改动都被记下 · 从 v0.001 起</p>
          <div className="trophy-line" />

          <div className="log-current">
            <div className="log-current-label">CURRENT VERSION · 当前版本</div>
            <div className="log-current-ver">{current}</div>
            <div className="log-current-sub">共 <strong>{total}</strong> 次改动 · 每次改动自动递增版本号</div>
          </div>
        </header>

        {/* 版本规则说明 */}
        <div className="log-rules">
          <div className="log-rules-title">// 版本号规则</div>
          <div className="log-rule"><span className="log-rule-freq">每次改动</span><span>最后一位小数 <b>＋1</b></span></div>
          <div className="log-rule"><span className="log-rule-freq">每 5 次</span><span>小数点后一位 <b>＋1</b></span></div>
          <div className="log-rule"><span className="log-rule-freq">每 10 次</span><span>个位数 <b>＋1</b></span></div>
          <div className="log-rules-note">格式 v{'{个位数}'}.{'{小数点后一位}'}0{'{最后一位小数}'}，中间位为固定占位；末位逢十进位归零。</div>
        </div>

        {/* 日志时间线：最新在最上 */}
        <div className="log-timeline">
          {changelog.map((c, i) => ({ c, n: i + 1 })).reverse().map(({ c, n }, idx) => {
            const isCurrent = n === total;
            return (
              <article key={n} className={`log-item ${isCurrent ? "current" : ""}`} style={{ animationDelay: `${Math.min(idx * 45, 400)}ms` }}>
                <div className="log-rail"><span className="log-dot" /></div>
                <div className="log-card">
                  <div className="log-card-top">
                    <span className="log-ver">{versionFor(n)}</span>
                    {isCurrent && <span className="log-now">✦ 当前版本</span>}
                    <span className="log-no">#{String(n).padStart(2, "0")}</span>
                  </div>
                  <div className="log-meta">
                    <span className="log-date">{c.date}</span>
                    <span className="log-tag" style={{ color: tagColor[c.tag], borderColor: tagColor[c.tag], boxShadow: `0 0 12px ${tagColor[c.tag]}55` }}>{c.tag}</span>
                  </div>
                  <h2 className="log-title">{c.title}</h2>
                  <p className="log-desc">{c.desc}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="log-foot">// END OF LOG · 起点 v0.001 → 当前 {current} · 共 {total} 次改动</div>
      </div>
    </main>
  );
}
