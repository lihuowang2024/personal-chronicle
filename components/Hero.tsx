/* eslint-disable @next/next/no-img-element */
import { events, identities, achievementGroups, profile, heroStats } from "@/data/events";

function calcSpan(): number | string {
  if (heroStats.spanYears !== null) return heroStats.spanYears;
  if (events.length === 0) return "—";
  const years = events.map((e) => parseInt(e.date.slice(0, 4), 10));
  return (Math.max(...years) - Math.min(...years)) || 1;
}

function momentCount(): number | string {
  if (heroStats.moments !== null) return heroStats.moments;
  return events.length || "—";
}

function totalAchievements() {
  return achievementGroups.reduce((n, g) => n + g.achievements.length, 0);
}
function doneAchievements() {
  return achievementGroups.reduce((n, g) => n + g.achievements.filter((a) => a.done).length, 0);
}

export default function Hero() {
  const span = calcSpan();
  const moments = momentCount();
  return (
    <header className="hero container" id="top">
      {profile.avatar && (
        <div className="hero-avatar-wrap">
          <img
            className="hero-avatar"
            src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}${profile.avatar}`}
            alt={`${profile.nickname || profile.name}的头像`}
          />
        </div>
      )}
      <span className="hero-badge">✦ CHRONICLE · {profile.nickname || profile.name}</span>
      <h1 className="hero-title">
        个人编年史
        <br />
        时光长廊
      </h1>
      <p className="hero-desc">{profile.description}</p>
      <p className="hero-motto">{profile.motto}</p>
      <p className="hero-author">— {profile.name}</p>
      <div className="hero-stats">
        <div className="stat">
          <span className="stat-num">{span}<em>{typeof span === "number" ? "年" : ""}</em></span>
          <span className="stat-label">时间跨度</span>
        </div>
        <div className="stat">
          <span className="stat-num">{moments}<em>{typeof moments === "number" ? "件" : ""}</em></span>
          <span className="stat-label">铭记时刻</span>
        </div>
        <div className="stat">
          <span className="stat-num">{identities.length}<em>个</em></span>
          <span className="stat-label">身份面具</span>
        </div>
        <div className="stat">
          <span className="stat-num">{doneAchievements()}<em>/{totalAchievements()}</em></span>
          <span className="stat-label">成就解锁</span>
        </div>
      </div>
    </header>
  );
}
