"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import { blogPosts, type BlogPost, type BlogKind } from "@/data/blog";

type Filter = "全部" | BlogKind;

// 把 YYYY.MM.DD / YYYY.M.D 统一成可比较的数字，兼容不补零的写法
function dateKey(d: string): number {
  const m = d.match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);
  if (!m) return 0;
  return Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]);
}

function yearOf(d: string): string {
  const m = d.match(/(\d{4})/);
  return m ? m[1] : "未标注";
}

function accentOf(k: BlogKind): string {
  return k === "日记" ? "#f472b6" : "#22d3ee";
}

export default function BlogPage() {
  const [filter, setFilter] = useState<Filter>("全部");
  const [desc, setDesc] = useState(true);
  const [selected, setSelected] = useState<BlogPost | null>(null);

  const total = blogPosts.length;
  const essays = blogPosts.filter((p) => p.kind === "随笔").length;
  const diaries = blogPosts.filter((p) => p.kind === "日记").length;
  const spanYears = new Set(blogPosts.map((p) => yearOf(p.date))).size;

  // 按时间排序：默认由晚到早；同一天按录入顺序，后写的排在前面
  const list = useMemo(() => {
    return blogPosts
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => filter === "全部" || p.kind === filter)
      .sort((a, b) => {
        const base = (dateKey(a.p.date) - dateKey(b.p.date)) || (a.i - b.i);
        return desc ? -base : base;
      })
      .map(({ p }) => p);
  }, [filter, desc]);

  // 按年份分组，分组顺序跟随当前排序方向
  const years = useMemo(() => {
    const map = new Map<string, BlogPost[]>();
    list.forEach((p) => {
      const y = yearOf(p.date);
      if (!map.has(y)) map.set(y, []);
      map.get(y)!.push(p);
    });
    return Array.from(map.entries());
  }, [list]);

  return (
    <main className="blog-page">
      <div className="blog-grid-bg" />
      <div className="blog-cable bc-a" />
      <div className="blog-cable bc-b" />

      <div className="container blog-inner">
        <Link href="/" className="blog-back">← 返回编年史</Link>

        <header className="blog-header">
          <div className="blog-badge">// BLOG ARCHIVE · 随笔 / 日记</div>
          <h1 className="blog-title">博客<span>手记</span></h1>
          <p className="blog-sub">写下来的随笔与日记，按时间顺序收进这座文字档案 · 点击任意一篇展开全文</p>
          <div className="blog-line" />

          <div className="blog-stats">
            <div className="bstat"><strong>{total}</strong><span>总篇数</span></div>
            <div className="bstat"><strong className="bstat-cyan">{essays}</strong><span>随笔</span></div>
            <div className="bstat"><strong className="bstat-pink">{diaries}</strong><span>日记</span></div>
            <div className="bstat"><strong>{spanYears}</strong><span>跨越年份</span></div>
          </div>
        </header>

        <div className="blog-controls">
          <div className="blog-filters" role="group" aria-label="按类型筛选">
            {(["全部", "随笔", "日记"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                className={`blog-filter ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
              >
                {f}<small>{f === "全部" ? total : f === "随笔" ? essays : diaries}</small>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="blog-order"
            onClick={() => setDesc((v) => !v)}
            aria-label="切换时间排序方向"
          >
            <span className="blog-order-icon">{desc ? "↓" : "↑"}</span>
            {desc ? "由晚到早" : "由早到晚"}
          </button>
        </div>

        {list.length === 0 ? (
          <div className="blog-empty">
            <span className="blog-empty-icon">✎</span>
            <h2>暂未接入</h2>
            <p>这里还没有收录任何随笔或日记。</p>
            <p>把想记录的内容发给我，我会按日期加进档案，页面会自动按时间排序。</p>
            <div className="blog-empty-code">// NO ENTRIES · 文字档案待写入</div>
          </div>
        ) : (
          <div className="blog-years">
            {years.map(([year, posts]) => (
              <section key={year} className="blog-year">
                <div className="blog-year-head">
                  <span className="blog-year-no">{year}</span>
                  <span className="blog-year-rule" />
                  <span className="blog-year-count">{posts.length} 篇</span>
                </div>
                <div className="blog-list">
                  {posts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className="blog-card"
                      onClick={() => setSelected(p)}
                      style={{ ["--post" as string]: accentOf(p.kind) }}
                      aria-label={`展开 ${p.date} ${p.title}`}
                    >
                      <span className="blog-card-no">{String(list.indexOf(p) + 1).padStart(2, "0")}</span>
                      <div className="blog-card-top">
                        <span className="blog-card-date">{p.date}</span>
                        <span className={`blog-card-kind ${p.kind === "日记" ? "diary" : "essay"}`}>{p.kind}</span>
                        {p.mood && <span className="blog-card-mood">{p.mood}</span>}
                      </div>
                      <h2 className="blog-card-title">{p.title}</h2>
                      <p className="blog-card-summary">{p.summary || (p.content[0] || "").slice(0, 90)}</p>
                      {p.tags && p.tags.length > 0 && (
                        <div className="blog-card-tags">{p.tags.map((t) => <span key={t}>#{t}</span>)}</div>
                      )}
                      <span className="blog-card-arrow">↗</span>
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="blog-foot">// BLOG ARCHIVE · 内容在 data/blog.ts 单一文件维护，按日期自动排序</div>
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        accent={selected ? accentOf(selected.kind) : "#22d3ee"}
        wide
      >
        {selected && (
          <article className="blog-detail">
            <div className="blog-detail-meta">
              <span className={`blog-card-kind ${selected.kind === "日记" ? "diary" : "essay"}`}>{selected.kind}</span>
              <span>{selected.date}</span>
              <span>NO. {selected.id}</span>
            </div>
            <h2 className="detail-title">{selected.title}</h2>
            {selected.summary && <p className="detail-tagline">{selected.summary}</p>}
            <div className="detail-divider" />
            <div className="blog-detail-body">
              {selected.content.map((para, i) => <p key={i}>{para}</p>)}
            </div>
            {selected.tags && selected.tags.length > 0 && (
              <div className="blog-detail-tags">{selected.tags.map((t) => <span key={t}>#{t}</span>)}</div>
            )}
            <div className="detail-foot">// BLOG ENTRY · {selected.date}</div>
          </article>
        )}
      </Modal>
    </main>
  );
}
