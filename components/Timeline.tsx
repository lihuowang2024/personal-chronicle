"use client";

import { useMemo, useState } from "react";
import { categories, type CategoryKey, type ChronicleEvent } from "@/data/events";

const CATEGORY_ICON: Record<CategoryKey, string> = {
  milestone: "✦", study: "📖", career: "💼", travel: "🧭",
  creation: "✍️", music: "🎵", life: "🌱",
};

function formatDate(d: string) {
  const parts = d.split("-");
  if (parts.length === 1) return `${parts[0]} 年`;
  if (parts.length === 2) return `${parts[0]} 年 ${Number(parts[1])} 月`;
  const [y, m, day] = parts;
  return `${y} 年 ${Number(m)} 月 ${Number(day)} 日`;
}

export default function Timeline({ events }: { events: ChronicleEvent[] }) {
  const [active, setActive] = useState<CategoryKey | "all">("all");

  const filtered = useMemo(() => {
    const list = active === "all" ? events : events.filter((e) => e.category === active);
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [events, active]);

  return (
    <section id="timeline">
      <div className="section container" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <span className="section-index">02 /</span>
          <h2 className="section-title">最新<span>动态</span></h2>
          <span className="section-sub">按时间倒序 · 共 {filtered.length} 条</span>
        </div>
        <div className="section-line" />
      </div>

      <nav className="filter-bar" aria-label="按类别筛选">
        <div className="container filter-inner">
          <button className={`chip ${active === "all" ? "active" : ""}`} onClick={() => setActive("all")}>全部</button>
          {(Object.keys(categories) as CategoryKey[]).map((key) => (
            <button
              key={key}
              className={`chip ${active === key ? "active" : ""}`}
              onClick={() => setActive(active === key ? "all" : key)}
            >
              {categories[key].label}
            </button>
          ))}
        </div>
      </nav>

      <div className="timeline container">
        {filtered.length === 0 && <p className="empty-tip">这个类别还没有记录。</p>}
        {filtered.map((e, i) => {
          const cat = categories[e.category];
          return (
            <div key={`${e.date}-${e.title}-${i}`} className="timeline-item" style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}>
              <div className="timeline-index">{String(i + 1).padStart(2, "0")}</div>
              <article
                className={`event ${e.highlight ? "highlight" : ""}`}
                style={{ "--dot-color": cat.color } as React.CSSProperties}
              >
                <div className="event-icon">{CATEGORY_ICON[e.category]}</div>
                <div className="event-main">
                  <div className="event-top">
                    <span className="event-date">{formatDate(e.date)}</span>
                    {e.identity && <span className="event-identity">· {e.identity}</span>}
                    <span className="event-category" style={{ color: cat.color, borderColor: `${cat.color}66` }}>{cat.label}</span>
                  </div>
                  <h3 className="event-title">{e.title}</h3>
                  {e.description && <p className="event-desc">{e.description}</p>}
                  {e.location && <p className="event-location">📍 {e.location}</p>}
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
