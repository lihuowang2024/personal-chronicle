"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { events } from "@/data/events";

export default function Timeline() {
  const [open, setOpen] = useState(false);
  const isEmpty = events.length === 0;

  return (
    <section id="timeline">
      <div className="section container" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <span className="section-index">03 /</span>
          <h2 className="section-title">最新<span>动态</span></h2>
          <span className="section-sub">按时间倒序 · {isEmpty ? "数据暂未接入" : `共 ${events.length} 条`}</span>
        </div>
        <div className="section-line" />
      </div>

      <div className="timeline container">
        {isEmpty ? (
          <button className="placeholder-card" onClick={() => setOpen(true)}>
            <span className="placeholder-scan" />
            <div className="placeholder-icon">📡</div>
            <div className="placeholder-title">暂未接入</div>
            <div className="placeholder-desc">动态数据通道尚未连接，点击查看详情</div>
            <span className="card-open">↗</span>
          </button>
        ) : (
          events.map((e, i) => (
            <div key={`${e.date}-${e.title}-${i}`} className="timeline-item" style={{ animationDelay: `${Math.min(i * 45, 360)}ms` }}>
              <div className="timeline-index">{String(i + 1).padStart(2, "0")}</div>
              <button className="event" onClick={() => setOpen(true)}>
                <div className="event-icon">✦</div>
                <div className="event-main">
                  <div className="event-top"><span className="event-date">{e.date}</span></div>
                  <h3 className="event-title">{e.title}</h3>
                  {e.description && <p className="event-desc">{e.description}</p>}
                </div>
              </button>
            </div>
          ))
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} accent="#22d3ee">
        <div className="detail-hero">
          <div className="detail-icon" style={{ borderColor: "#22d3ee", boxShadow: "0 0 26px #22d3ee66" }}>📡</div>
          <div className="detail-role">DATA STREAM · 数据流</div>
          <h2 className="detail-title">暂未接入</h2>
          <p className="detail-tagline">动态数据通道尚未连接。</p>
          <div className="detail-divider" />
          <div className="detail-body">
            <p>这里还没有记录。等你告诉我值得记下的时刻，我会把它们放进这条时间轴。</p>
          </div>
          <div className="detail-foot">// DATA STREAM · 等待接入</div>
        </div>
      </Modal>
    </section>
  );
}
