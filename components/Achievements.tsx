import { achievementGroups } from "@/data/events";

export default function Achievements() {
  const total = achievementGroups.reduce((n, g) => n + g.achievements.length, 0);
  const done = achievementGroups.reduce((n, g) => n + g.achievements.filter((a) => a.done).length, 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="section container" id="achievements">
      <div className="section-head">
        <span className="section-index">03 /</span>
        <h2 className="section-title">成就<span>墙</span></h2>
        <span className="section-sub">有些已经点亮，有些还在路上</span>
      </div>
      <div className="section-line" />

      <div className="achievement-summary">
        <div className="achievement-ring">
          <div><strong>{percent}%</strong><br /><small>已完成</small></div>
        </div>
        <div className="achievement-summary-text">
          <h3>ACHIEVEMENT LOG · 成就日志</h3>
          <p>和时间较劲，把一个个「未完成」变成「已解锁」。已点亮 {done} / {total} 枚徽章。</p>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div>
        </div>
      </div>

      {achievementGroups.map((group) => {
        const groupDone = group.achievements.filter((a) => a.done).length;
        return (
          <div key={group.name} className="achievement-group">
            <div className="group-head">
              <span className="group-icon">{group.icon}</span>
              <span className="group-name">{group.name}</span>
              <span className="group-sub">/ {group.subtitle}</span>
              <span className="group-count">{groupDone} / {group.achievements.length}</span>
            </div>
            <div className="group-grid">
              {group.achievements.map((a, i) => (
                <div
                  key={a.name + i}
                  className={`achievement ${a.done ? "done" : ""}`}
                  style={{ animationDelay: `${Math.min(i * 45, 300)}ms` }}
                >
                  <div className="badge">{a.icon}</div>
                  <div className="ach-name">{a.name}</div>
                  <div className="ach-desc">{a.description}</div>
                  <div className="ach-meta">
                    {a.done ? `已解锁 ${a.date || ""}` : a.progress ? `${a.progress}` : "未解锁"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
