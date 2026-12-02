import Link from "next/link";
import { identities } from "@/data/events";

export default function Identities() {
  return (
    <section className="section container" id="identities">
      <div className="section-head">
        <span className="section-index">01 /</span>
        <h2 className="section-title">身份<span>卡牌</span></h2>
        <span className="section-sub">同一个我，不同的面 · 点击进入独立档案页</span>
      </div>
      <div className="section-line" />
      <div className="identity-grid">
        {identities.map((identity, idx) => (
          <Link
            key={identity.slug}
            href={`/identity/${identity.slug}`}
            className="identity-card"
            style={{ "--accent": identity.accent, animationDelay: `${Math.min(idx * 60, 350)}ms` } as React.CSSProperties}
          >
            <div className="identity-avatar">{identity.avatar}</div>
            <div className="identity-body">
              <div className="identity-role">{identity.role}</div>
              <h3 className="identity-name">{identity.name}</h3>
              <p className="identity-desc">{identity.tagline}</p>
              <div className="identity-tags">
                {identity.tags.map((tag) => (
                  <span key={tag} className="identity-tag">{tag}</span>
                ))}
              </div>
            </div>
            <span className="card-open">↗</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
