"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { career } from "@/data/events";

export default function Career() {
  const [open, setOpen] = useState(false);

  return (
    <section className="section container" id="career">
      <div className="section-head">
        <span className="section-index">02 /</span>
        <h2 className="section-title">职业<span>档案</span></h2>
        <span className="section-sub">事业线 · 点击查看详情</span>
      </div>
      <div className="section-line" />
      <button className="career-card" onClick={() => setOpen(true)} style={{ "--accent": career.accent } as React.CSSProperties}>
        <div className="career-icon">{career.avatar}</div>
        <div className="career-main">
          <div className="identity-role">{career.role}</div>
          <h3 className="career-name">{career.name}</h3>
          <p className="career-tagline">{career.tagline}</p>
        </div>
        <span className="career-cta">查看档案 <span>↗</span></span>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} accent={career.accent}>
        <div className="detail-hero">
          <div className="detail-icon" style={{ borderColor: career.accent, boxShadow: `0 0 26px ${career.accent}66` }}>{career.avatar}</div>
          <div className="detail-role">{career.role}</div>
          <h2 className="detail-title">{career.name}</h2>
          <p className="detail-tagline">{career.tagline}</p>
          <div className="detail-divider" />
          <div className="detail-body">
            {career.detail.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <div className="detail-foot">// CAREER FILE · 数据暂未接入</div>
        </div>
      </Modal>
    </section>
  );
}
