import type { CSSProperties } from "react";
import Link from "next/link";
import { identities } from "@/data/events";

// 静态导出：为 7 张身份卡各生成一个独立页面
export const dynamicParams = false;

export function generateStaticParams() {
  return identities.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const id = identities.find((i) => i.slug === slug);
  return {
    title: id ? `${id.name} · 身份档案 · 至不渝的个人编年史` : "身份档案",
    description: id ? id.tagline : "个人编年史身份档案",
  };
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

export default async function IdentityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const idx = identities.findIndex((i) => i.slug === slug);
  const id = identities[idx];

  if (!id) {
    return (
      <main className="idp-page">
        <div className="trophy-grid-bg" />
        <div className="container idp-inner">
          <Link href="/" className="trophy-back">← 返回编年史</Link>
          <div className="idp-notfound">
            <div className="idp-badge">// IDENTITY FILE · 身份档案</div>
            <h1>身份档案未找到</h1>
            <p>该身份编号不存在，或档案尚未建立。</p>
            <Link href="/" className="idp-switch-back">返回首页 →</Link>
          </div>
        </div>
      </main>
    );
  }

  const keywords = id.keywords && id.keywords.length ? id.keywords : id.tags;
  const intro = id.intro && id.intro.length ? id.intro : id.detail;
  const timeline = id.timeline || [];
  const works = id.works || [];
  const related = id.related || [];
  const annex = id.annex || [];
  const others = identities.filter((i) => i.slug !== slug);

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

        {/* 01 身份关键词 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">01</span>
            <h2>身份关键词</h2>
            <span className="idp-en">KEYWORDS</span>
          </div>
          <div className="idp-keywords">
            {keywords.map((k) => <span key={k} className="idp-kw">#{k}</span>)}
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

        {/* 03 主要作品 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">03</span>
            <h2>主要作品</h2>
            <span className="idp-en">WORKS</span>
            <span className="idp-count">{works.length} 项</span>
          </div>
          {works.length ? (
            <div className="idp-works">
              {works.map((w, i) => (
                <div className="idp-work" key={i}>
                  <span className="idp-work-no">0{i + 1}</span>
                  <div className="idp-work-body">
                    <h3>{w.name}</h3>
                    {w.desc && <p>{w.desc}</p>}
                  </div>
                  {w.meta && <span className="idp-work-meta">{w.meta}</span>}
                </div>
              ))}
            </div>
          ) : <Empty text="主要作品暂未接入" />}
        </section>

        {/* 04 时间轴 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">04</span>
            <h2>时间轴</h2>
            <span className="idp-en">TIMELINE</span>
            <span className="idp-count">{timeline.length} 条</span>
          </div>
          {timeline.length ? (
            <div className="idp-timeline">
              {timeline.map((t, i) => (
                <div className="idp-tl-item" key={i}>
                  <div className="idp-tl-rail"><span className="idp-tl-dot" /></div>
                  <div className="idp-tl-card">
                    <span className="idp-tl-date">{t.date}</span>
                    <h3>{t.title}</h3>
                    {t.desc && <p>{t.desc}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty text="时间轴暂未接入" />}
        </section>

        {/* 05 有关条目 / 附属条目 */}
        <section className="idp-block">
          <div className="idp-block-head">
            <span className="idp-no">05</span>
            <h2>有关条目 · 附属条目</h2>
            <span className="idp-en">RELATED / ANNEX</span>
          </div>
          <div className="idp-related-grid">
            <div className="idp-panel idp-sub">
              <h3>有关条目 <small>RELATED</small></h3>
              {related.length
                ? <ul className="idp-list">{related.map((r, i) => <li key={i}>{r}</li>)}</ul>
                : <p className="idp-empty-inline">暂未接入 · 内容待补充</p>}
            </div>
            <div className="idp-panel idp-sub">
              <h3>附属条目 <small>ANNEX</small></h3>
              {annex.length
                ? <ul className="idp-list">{annex.map((r, i) => <li key={i}>{r}</li>)}</ul>
                : <p className="idp-empty-inline">暂未接入 · 内容待补充</p>}
            </div>
          </div>
        </section>

        {/* 联动：切换身份 */}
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

        <div className="idp-foot">// IDENTITY FILE · {id.name} · 各板块内容可在 events.ts 单一文件中补全</div>
        <Link href="/" className="trophy-back idp-back-bottom">← 返回编年史</Link>
      </div>
    </main>
  );
}
