"use client";

import { useMemo, useState } from "react";
import {
  categories,
  type CategoryKey,
  type ChronicleEvent,
} from "@/data/events";

function sortDesc(a: ChronicleEvent, b: ChronicleEvent) {
  return b.date.localeCompare(a.date);
}

function groupByYear(events: ChronicleEvent[]) {
  const map = new Map<string, ChronicleEvent[]>();
  for (const e of events) {
    const year = e.date.slice(0, 4);
    if (!map.has(year)) map.set(year, []);
    map.get(year)!.push(e);
  }
  // 年份倒序（新→旧），年内按日期倒序
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

function formatDate(d: string) {
  const parts = d.split("-");
  if (parts.length === 1) return `${parts[0]} 年`;
  if (parts.length === 2) return `${parts[0]} 年 ${parts[1]} 月`;
  const [y, m, day] = parts;
  return `${y} 年 ${Number(m)} 月 ${Number(day)} 日`;
}

export default function Timeline({
  events,
  siteName,
}: {
  events: ChronicleEvent[];
  siteName: string;
}) {
  const [active, setActive] = useState<CategoryKey | "all">("all");

  const filtered = useMemo(
    () => (active === "all" ? events : events.filter((e) => e.category === active)).sort(sortDesc),
    [events, active]
  );

  const grouped = useMemo(() => groupByYear(filtered), [filtered]);

  return (
    <>
      {/* 类别筛选栏 */}
      <nav className="filter-bar" aria-label="按类别筛选">
        <div className="container filter-inner">
          <button
            className={`chip ${active === "all" ? "active" : ""}`}
            onClick={() => setActive("all")}
          >
            全部
          </button>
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

      {/* 时间轴 */}
      <section className="timeline-section container">
        {grouped.length === 0 && (
          <p className="empty-tip">这个篇章还没有记录，去 data/events.ts 添加吧。</p>
        )}

        {grouped.map(([year, list]) => (
          <div key={year} className="year-block" id={`year-${year}`}>
            <div className="year-label" aria-hidden="true">
              {year}
            </div>
            <div className="event-list">
              {list.map((e, i) => {
                const cat = categories[e.category];
                return (
                  <article
                    key={`${e.date}-${e.title}-${i}`}
                    className={`event ${e.highlight ? "highlight" : ""}`}
                    style={
                      {
                        "--dot-color": cat.color,
                        animationDelay: `${Math.min(i * 60, 360)}ms`,
                      } as React.CSSProperties
                    }
                  >
                    <div className="event-date">
                      <span>{formatDate(e.date)}</span>
                      <span
                        className="event-category"
                        style={{ color: cat.color, borderColor: `${cat.color}55` }}
                      >
                        {cat.label}
                      </span>
                    </div>
                    <h3 className="event-title">{e.title}</h3>
                    {e.description && <p className="event-desc">{e.description}</p>}
                    {e.location && <span className="event-location">📍 {e.location}</span>}
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <footer className="footer">
        <div className="container">
          <p>
            {siteName} · 由 {events.length} 段记忆组成
          </p>
          <div className="footer-links">
            <a href="https://vercel.com" target="_blank" rel="noreferrer">
              Deployed on Vercel
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
