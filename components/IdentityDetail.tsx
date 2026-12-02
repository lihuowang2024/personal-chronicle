"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import {
  identities,
  type Identity,
  type IdentityEntry,
  type IdentityKeyword,
  type IdentityRelated,
  type IdentityWork,
  type IdentityTimelineItem,
} from "@/data/events";

// 弹窗里展示的「条目档案」统一结构
interface EntryDetail {
  eyebrow: string;   // 档案类型标签
  title: string;      // 条目标题
  desc?: string;      // 一句话简介
  detail?: string[];  // 详细介绍（未提供则显示「暂未接入」）
  meta?: string;      // 附加信息（日期 / 标记）
  href?: string;      // 相关页面链接
}

// 字符串简写与对象形式统一成对象，不编造任何缺省内容
function asEntry(v: IdentityKeyword | IdentityRelated): IdentityEntry {
  return typeof v === "string" ? { label: v } : v;
}

function Empty({ text }: { text: string }) {
  return (
    <div className="idp-empty">
      <span className="idp-empty-glyph">◇</span>
      <span>{text}</span>
      <small>// 内容待补充 · 暂未接入</small>
    </div>
  );
}

export default function IdentityDetail({ id, idx }: { id: Identity; idx: number }) {
  const [selected, setSelected] = useState<EntryDetail | null>(null);

  const keywords = id.keywords && id.keywords.length ? id.keywords : id.tags;
  const intro = id.intro && id.intro.length ? id.intro : id.detail;
  const timeline = id.timeline || [];
  const works = id.works || [];
  const related = id.related || [];
  const annex = id.annex || [];
  const others = identities.filter((i) => i.slug !== id.slug);

  // 身份关键词 → 条目档案（可带相关页面链接）
  const openKeyword = (k: IdentityKeyword | IdentityRelated) => {
    const e = asEntry(k);
    setSelected({
      eyebrow: "KEYWORD FILE · 身份关键词",
      title: `# ${e.label}`,
      desc: e.desc,
      detail: e.detail,
      href: e.href,
      meta: `所属身份 / ${id.name}`,
    });
  };

  // 主要作品 → 条目档案
  const openWork = (w: IdentityWork) =>
    setSelected({
      eyebrow: "WORK FILE · 主要作品",
      title: w.name,
      desc: w.desc,
      detail: w.detail,
      href: w.href,
      meta: w.meta ? `标记 / ${w.meta}` : `所属身份 / ${id.name}`,
    });

  // 有关条目 / 附属条目 → 条目档案
  const openRelated = (r: IdentityKeyword | IdentityRelated, kind: string) => {
    const e = asEntry(r);
    setSelected({
      eyebrow: `ENTRY FILE · ${kind}`,
      title: e.label,
      desc: e.desc,
      detail: e.detail,
      href: e.href,
      meta: `所属身份 / ${id.name}`,
    });
  };

  // 时间轴每个节点 → 详细介绍对话框
  const openTimeline = (t: IdentityTimelineItem) =>
    setSelected({
      eyebrow: "TIMELINE NODE · 时间节点",
      title: t.title,
      desc: t.desc,
      detail: t.detail,
      meta: `时间 / ${t.date}`,
    });

  return (
    <main className="idp-page" style={{ "--accent": id.accent } as CSSProperties}>
      <div className="trophy-grid-bg" />
      <div className="trophy-cable tc-a" />
      <div className="trophy-cable tc-b" />
      <div className="trophy-cable tc-c" />

      <div className="container idp-inner">
        <Link href="/" className="trophy-back">← 返回编年史</Link>

        <header className="idp-header">
          <div className="idp-badge">// IDENTITY FILE · 身份档案</div>
          <div className="idp-avatar"><span>{id.avatar}</span></div>
          <h1 className="idp-title">{id.name}</h1>
          <div className="idp-role">{id.role}</div>
          <p className="idp-tagline">{id.tagline}</p>
          <div className="idp-line" />
          <div className="idp-quick">
            <span>档案编号 / ID-{String(idx + 1).padStart(2, "0")}</span>
            <span>关键词 {keywords.length}</span>
            <span>时间轴 {timeline.length} 条</span>
            <span>主要作品 {works.length} 项</span>
          </div>
        </header>

        {/* 01 身份关键词 · 点击打开条目档案 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">01</span>
            <h2>身份关键词</h2>
            <span className="idp-en">KEYWORDS</span>
            <span className="idp-count">点击打开相关页面</span>
          </div>
          <div className="idp-keywords">
            {keywords.map((k, i) => {
              const label = asEntry(k).label;
              return (
                <button
                  type="button"
                  key={i}
                  className="idp-kw"
                  onClick={() => openKeyword(k)}
                  aria-label={`查看关键词 ${label} 的相关页面`}
                >
                  #{label}<span className="idp-hit">↗</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 02 介绍 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">02</span>
            <h2>介绍</h2>
            <span className="idp-en">PROFILE / ABOUT</span>
          </div>
          <div className="idp-panel idp-intro">
            {intro.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </section>

        {/* 03 主要作品 · 点击打开条目档案 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">03</span>
            <h2>主要作品</h2>
            <span className="idp-en">WORKS</span>
            <span className="idp-count">{works.length} 项 · 点击打开相关页面</span>
          </div>
          {works.length ? (
            <div className="idp-works">
              {works.map((w, i) => (
                <button
                  type="button"
                  className="idp-work"
                  key={i}
                  onClick={() => openWork(w)}
                  aria-label={`查看作品 ${w.name} 的相关页面`}
                >
                  <span className="idp-work-no">0{i + 1}</span>
                  <div className="idp-work-body">
                    <h3>{w.name}</h3>
                    {w.desc && <p>{w.desc}</p>}
                  </div>
                  {w.meta && <span className="idp-work-meta">{w.meta}</span>}
                  <span className="idp-hit">↗</span>
                </button>
              ))}
            </div>
          ) : <Empty text="主要作品暂未接入" />}
        </section>

        {/* 04 有关条目 / 附属条目 · 点击打开条目档案 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">04</span>
            <h2>有关条目 · 附属条目</h2>
            <span className="idp-en">RELATED / ANNEX</span>
            <span className="idp-count">点击打开相关页面</span>
          </div>
          <div className="idp-related-grid">
            <div className="idp-panel idp-sub">
              <h3>有关条目 <small>RELATED</small></h3>
              {related.length
                ? <div className="idp-list">
                    {related.map((r, i) => (
                      <button
                        type="button"
                        className="idp-list-item"
                        key={i}
                        onClick={() => openRelated(r, "有关条目")}
                        aria-label={`查看有关条目 ${asEntry(r).label} 的相关页面`}
                      >
                        {asEntry(r).label}<span className="idp-hit">↗</span>
                      </button>
                    ))}
                  </div>
                : <p className="idp-empty-inline">暂未接入 · 内容待补充</p>}
            </div>
            <div className="idp-panel idp-sub">
              <h3>附属条目 <small>ANNEX</small></h3>
              {annex.length
                ? <div className="idp-list">
                    {annex.map((r, i) => (
                      <button
                        type="button"
                        className="idp-list-item"
                        key={i}
                        onClick={() => openRelated(r, "附属条目")}
                        aria-label={`查看附属条目 ${asEntry(r).label} 的相关页面`}
                      >
                        {asEntry(r).label}<span className="idp-hit">↗</span>
                      </button>
                    ))}
                  </div>
                : <p className="idp-empty-inline">暂未接入 · 内容待补充</p>}
            </div>
          </div>
        </section>

        {/* 05 联动：切换身份 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">↔</span>
            <h2>切换身份</h2>
            <span className="idp-en">SWITCH IDENTITY</span>
          </div>
          <div className="idp-switch">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={`/identity/${o.slug}`}
                className="idp-switch-card"
                style={{ "--accent": o.accent } as CSSProperties}
              >
                <span className="idp-switch-avatar">{o.avatar}</span>
                <span className="idp-switch-text">
                  <span className="idp-switch-name">{o.name}</span>
                  <span className="idp-switch-role">{o.role.split(" · ")[0]}</span>
                </span>
                <span className="idp-switch-arrow">↗</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 06 时间轴 · 页面最下面，每个节点点击弹出详细介绍 */}
        <section className="idp-block idp-block-timeline">
          <div className="idp-block-head">
            <span className="idp-no">06</span>
            <h2>时间轴</h2>
            <span className="idp-en">TIMELINE</span>
            <span className="idp-count">{timeline.length} 条 · 点击节点看详情</span>
          </div>
          {timeline.length ? (
            <div className="idp-timeline">
              {timeline.map((t, i) => (
                <div className="idp-tl-item" key={i}>
                  <div className="idp-tl-rail"><span className="idp-tl-dot" /></div>
                  <button
                    type="button"
                    className="idp-tl-card"
                    onClick={() => openTimeline(t)}
                    aria-label={`查看时间节点 ${t.title} 的详细介绍`}
                  >
                    <span className="idp-tl-date">{t.date}</span>
                    <h3>{t.title}</h3>
                    {t.desc && <p>{t.desc}</p>}
                    <span className="idp-tl-hit">↗ 点击展开详细介绍</span>
                  </button>
                </div>
              ))}
            </div>
          ) : <Empty text="时间轴暂未接入" />}
        </section>

        <div className="idp-foot">// IDENTITY FILE · {id.name} · 关键词、作品、有关条目与时间节点均可点击查看，内容可在 events.ts 单一文件中补全</div>
        <Link href="/" className="trophy-back idp-back-bottom">← 返回编年史</Link>
      </div>

      {/* 条目档案 / 时间节点详情对话框 */}
      <Modal open={!!selected} onClose={() => setSelected(null)} accent={id.accent}>
        {selected && (
          <div className="detail-hero idp-entry">
            <div className="detail-role">{selected.eyebrow}</div>
            <h2 className="detail-title">{selected.title}</h2>
            {selected.desc && <p className="detail-tagline">{selected.desc}</p>}
            {selected.meta && <div className="trophy-detail-meta"><span>{selected.meta}</span></div>}
            <div className="detail-divider" />
            <div className="detail-body">
              {selected.detail && selected.detail.length
                ? selected.detail.map((p, i) => <p key={i}>{p}</p>)
                : <p className="idp-entry-empty">该条目暂未接入 · 内容待补充</p>}
            </div>
            {selected.href && (
              <a className="idp-entry-link" href={selected.href} target="_blank" rel="noopener noreferrer">
                打开相关页面 ↗
              </a>
            )}
            <div className="detail-foot">// ENTRY FILE · {id.name}</div>
          </div>
        )}
      </Modal>
    </main>
  );
}
