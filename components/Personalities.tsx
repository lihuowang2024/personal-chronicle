"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import { personalities, type Personality } from "@/data/events";

export default function Personalities() {
  const [dealt, setDealt] = useState(false);
  const [selected, setSelected] = useState<Personality | null>(null);
  const [egg, setEgg] = useState(false);
  const [eggText, setEggText] = useState("");

  const openCard = (p: Personality) => {
    if (p.easterEgg) {
      // 小王彩蛋：突然出现几个字
      setEgg(true);
      setEggText("");
      const text = "第五人格启动";
      let i = 0;
      const timer = setInterval(() => {
        i++;
        setEggText(text.slice(0, i));
        if (i >= text.length) clearInterval(timer);
      }, 180);
      return;
    }
    setSelected(p);
  };

  return (
    <section className="section container" id="personalities">
      <div className="section-head">
        <span className="section-index">06 /</span>
        <h2 className="section-title">人格<span>牌阵</span></h2>
        <span className="section-sub">六张牌，六种人格 · 点击启动牌阵</span>
      </div>
      <div className="section-line" />

      <div className={`card-table ${dealt ? "dealt" : ""}`}>
        <div className="card-deck">
          {personalities.map((p, i) => (
            <button
              key={p.name}
              className={`poker-card ${p.color} ${dealt ? "dealt" : ""}`}
              style={
                {
                  "--i": i,
                  "--count": personalities.length,
                  "--delay": `${i * 90}ms`,
                } as React.CSSProperties
              }
              onClick={() => dealt && openCard(p)}
              aria-label={`${p.card} 人格卡`}
            >
              <div className="poker-face">
                <div className="poker-corner top">
                  <span className="poker-rank">{p.card}</span>
                  <span className="poker-suit">{p.suit}</span>
                </div>
                <div className="poker-center">
                  {p.card === "大王" || p.card === "小王" ? (
                    <span className="joker-face">{p.card === "大王" ? "🃏" : "🃏"}</span>
                  ) : (
                    <span className="poker-big-suit">{p.suit}</span>
                  )}
                </div>
                <div className="poker-corner bottom">
                  <span className="poker-rank">{p.card}</span>
                  <span className="poker-suit">{p.suit}</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {!dealt && (
          <button className="deal-btn" onClick={() => setDealt(true)}>
            <span className="deal-glow" />✦ 点击启动牌阵 ✦
          </button>
        )}
        {dealt && (
          <button className="reset-deck-btn" onClick={() => { setDealt(false); setSelected(null); }}>
            ↻ 收起牌阵
          </button>
        )}
      </div>

      {/* 人格介绍弹窗 */}
      <Modal open={!!selected} onClose={() => setSelected(null)} accent={selected?.color === "red" ? "#ef4444" : "#60a5fa"}>
        {selected && (
          <div className="detail-hero">
            <div className="poker-mini" style={{ color: selected.color === "red" ? "#ef4444" : selected.color === "black" ? "#e8f0ff" : "#a78bfa" }}>
              <span>{selected.card}</span><span>{selected.suit}</span>
            </div>
            <div className="detail-role">PERSONALITY · 人格档案{selected.role ? ` · ${selected.role}` : ""}</div>
            <h2 className="detail-title">{selected.name}</h2>
            <div className="detail-divider" />
            <div className="detail-body">
              {selected.detail.length ? selected.detail.map((p, i) => <p key={i}>{p}</p>) : <p>档案暂未接入。</p>}
            </div>
            {selected.signature && (
              <div className="personality-signature">
                <span className="sig-mark">“</span>
                <span className="sig-text">{selected.signature}</span>
                <span className="sig-mark">”</span>
                <div className="sig-by">— {selected.name} · 一句话签名</div>
              </div>
            )}
            <div className="detail-foot">// {selected.card} · 人格档案</div>
          </div>
        )}
      </Modal>

      {/* 小王彩蛋：第五人格启动 */}
      {egg && (
        <div className="egg-overlay" onClick={() => setEgg(false)}>
          <div className="egg-glitch">{eggText}<span className="egg-cursor">_</span></div>
          <div className="egg-sub">点击任意处关闭</div>
        </div>
      )}
    </section>
  );
}
