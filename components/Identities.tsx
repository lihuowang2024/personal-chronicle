"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { identities, type Identity } from "@/data/events";

export default function Identities() {
  const [selected, setSelected] = useState<Identity | null>(null);

  return (
    <section className="section container" id="identities">
      <div className="section-head">
        <span className="section-index">01 /</span>
        <h2 className="section-title">身份<span>卡牌</span></h2>
        <span className="section-sub">同一个我，不同的面 · 点击查看详情</span>
      </div>
      <div className="section-line" />
      <div className="identity-grid">
        {identities.map((identity, idx) => (
          <button
            key={identity.name}
            className="identity-card"
            style={{ "--accent": identity.accent, animationDelay: `${Math.min(idx * 60, 350)}ms` } as React.CSSProperties}
            onClick={() => setSelected(identity)}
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
          </button>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} accent={selected?.accent}>
        {selected && (
          <div className="detail-hero">
            <div className="detail-icon" style={{ borderColor: selected.accent, boxShadow: `0 0 26px ${selected.accent}66` }}>{selected.avatar}</div>
            <div className="detail-role">{selected.role}</div>
            <h2 className="detail-title">{selected.name}</h2>
            <p className="detail-tagline">{selected.tagline}</p>
            <div className="detail-tags">
              {selected.tags.map((t) => <span key={t} className="identity-tag" style={{ color: selected.accent, borderColor: `${selected.accent}66` }}>{t}</span>)}
            </div>
            <div className="detail-divider" />
            <div className="detail-body">
              {selected.detail.map((p, i) => <p key={i}>{p}</p>)}
            </div>
            <div className="detail-foot">// IDENTITY FILE · 数据暂未接入</div>
          </div>
        )}
      </Modal>
    </section>
  );
}
