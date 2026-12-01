import { events, categories, profile } from "@/data/events";

function formatDateStat() {
  const years = events.map((e) => parseInt(e.date.slice(0, 4), 10));
  const min = Math.min(...years);
  const max = Math.max(...years);
  return max - min || 1;
}

export default function Hero() {
  const span = formatDateStat();
  const eventCount = events.length;
  const categoryCount = new Set(events.map((e) => e.category)).size;

  return (
    <header className="hero container">
      <span className="hero-badge">✦ CHRONICLE · {profile.nickname || profile.name}</span>
      <h1 className="hero-title">
        个人编年史
        <br />
        时光长廊
      </h1>
      <p className="hero-motto">{profile.motto}</p>
      <p className="hero-author">— {profile.name}</p>
      <div className="hero-stats">
        <div className="stat">
          <span className="stat-num">
            {span}
            <em>年</em>
          </span>
          <span className="stat-label">时间跨度</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            {eventCount}
            <em>件</em>
          </span>
          <span className="stat-label">铭记时刻</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            {categoryCount}
            <em>类</em>
          </span>
          <span className="stat-label">人生篇章</span>
        </div>
      </div>
    </header>
  );
}
