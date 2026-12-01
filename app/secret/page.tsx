"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import { hiddenAchievements, type HiddenAchievement } from "@/data/events";

export default function SecretPage() {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<HiddenAchievement | null>(null);

  useEffect(() => {
    setUnlocked(sessionStorage.getItem("chronicle_secret") === "unlocked");
  }, []);

  if (unlocked === null) return null;

  if (!unlocked) {
    return (
      <main className="secret-denied">
        <div className="denied-box">
          <div className="denied-icon">⛔</div>
          <h1>访问被拒绝</h1>
          <p>⚠ 警告:您未获得最高权限</p>
          <Link href="/" className="denied-back">← 返回首页</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="secret-page">
      <div className="secret-grid-bg" />
      <div className="secret-cable cable-a" />
      <div className="secret-cable cable-b" />
      <div className="container secret-inner">
        <div className="secret-badge">// CLASSIFIED · 最高权限已解锁</div>
        <h1 className="secret-title">隐藏成就</h1>
        <p className="secret-sub">HIDDEN ACHIEVEMENTS · 仅此一处 · 点击查看详情</p>
        <div className="secret-line" />
        <div className="secret-list">
          {hiddenAchievements.map((a, i) => (
            <button key={a.name} className="secret-card" style={{ animationDelay: `${i * 140}ms` }} onClick={() => setSelected(a)}>
              <span className="secret-index">0{i + 1}</span>
              <div className="secret-icon">{a.icon}</div>
              <div className="secret-card-body">
                <h2>{a.name}</h2>
                <p>{a.detail || "点击查看详情"}</p>
              </div>
              <span className="secret-unlocked">✦ 已解锁</span>
            </button>
          ))}
        </div>
        <Link href="/" className="secret-back">← 返回编年史</Link>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} accent="#ef4444">
        {selected && (
          <div className="detail-hero">
            <div className="detail-icon" style={{ borderColor: "#ef4444", boxShadow: "0 0 26px #ef444466" }}>{selected.icon}</div>
            <div className="detail-role" style={{ color: "#ef4444" }}>HIDDEN ACHIEVEMENT · 隐藏成就</div>
            <h2 className="detail-title">{selected.name}</h2>
            <div className="detail-divider" />
            <div className="detail-body">
              {selected.detail ? <p>{selected.detail}</p> : <p className="detail-empty">内容待补充</p>}
            </div>
            <div className="detail-foot">// CLASSIFIED FILE</div>
          </div>
        )}
      </Modal>
    </main>
  );
}
