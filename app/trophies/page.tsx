"use client";

import { useState } from "react";
import Link from "next/link";
import Trophy from "@/components/Trophy";
import Modal from "@/components/Modal";
import {
  achievementGroups, trophyTierInfo, extraTrophies,
  type Achievement, type AchievementGroup, type TrophyTier,
} from "@/data/events";

type FlatAchievement = Achievement & { group: string };

const tierOrder: TrophyTier[] = ["legendary", "diamond", "silver", "bronze"];

export default function TrophiesPage() {
  const [selected, setSelected] = useState<FlatAchievement | null>(null);

  // 扁平化所有成就，并打上分组名；再并入奖杯架专属奖杯
  const all: FlatAchievement[] = [
    ...achievementGroups.flatMap((g: AchievementGroup) =>
      g.achievements.map((a) => ({ ...a, group: g.name }))
    ),
    ...extraTrophies,
  ];

  const total = all.length;
  const done = all.filter((a) => a.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  const countByTier = (t: TrophyTier) => all.filter((a) => (a.tier || "bronze") === t).length;

  const openDetail = (a: FlatAchievement) => setSelected(a);

  const detailTier = selected ? trophyTierInfo[selected.tier || "bronze"] : null;

  return (
    <main className="trophy-page">
      <div className="trophy-grid-bg" />
      <div className="trophy-cable tc-a" />
      <div className="trophy-cable tc-b" />
      <div className="trophy-cable tc-c" />

      <div className="container trophy-inner">
        <Link href="/" className="trophy-back">← 返回编年史</Link>

        <header className="trophy-header">
          <div className="trophy-badge">// TROPHY CABINET · 荣誉陈列室</div>
          <h1 className="trophy-title">奖杯<span>架</span></h1>
          <p className="trophy-sub">每一座奖杯，都是一段被时间盖章的记忆 · 点击查看详情</p>
          <div className="trophy-line" />

          <div className="trophy-stats">
            <div className="tstat">
              <strong>{total}</strong><span>奖杯总数</span>
            </div>
            <div className="tstat">
              <strong className="gold">{done}</strong><span>已点亮</span>
            </div>
            <div className="tstat">
              <strong>{percent}%</strong><span>完成度</span>
            </div>
          </div>
        </header>

        {/* 级别图例 */}
        <div className="tier-legend">
          {tierOrder.map((t) => {
            const info = trophyTierInfo[t];
            return (
              <span key={t} className="tier-legend-item" style={{ ["--tier" as string]: info.color, ["--tier-glow" as string]: info.glow }}>
                <i />{info.label} <small>{info.en}</small> · {countByTier(t)}
              </span>
            );
          })}
        </div>

        {/* 按级别分区的奖杯架 */}
        {tierOrder.map((tier) => {
          const info = trophyTierInfo[tier];
          const items = all.filter((a) => (a.tier || "bronze") === tier);
          if (items.length === 0) return null;
          const tierDone = items.filter((a) => a.done).length;
          return (
            <section key={tier} className="trophy-section" style={{ ["--tier" as string]: info.color, ["--tier-glow" as string]: info.glow }}>
              <div className="trophy-section-head">
                <span className="trophy-section-rank">0{info.rank}</span>
                <h2>{info.label}<span>级别</span></h2>
                <span className="trophy-section-en">{info.en} TIER</span>
                <span className="trophy-section-count">{tierDone} / {items.length} 已点亮</span>
              </div>

              <div className="shelf">
                <div className="shelf-board" />
                <div className="shelf-items">
                  {items.map((a, i) => {
                    const aKey = `${a.group}-${a.name}-${i}`;
                    return (
                      <button
                        key={aKey}
                        className={`trophy-item ${a.done ? "done" : "locked"}`}
                        style={{ animationDelay: `${i * 60}ms` }}
                        onClick={() => openDetail(a)}
                        aria-label={`查看奖杯 ${a.name} 详情`}
                      >
                        <div className="trophy-glow" />
                        <Trophy tier={tier} locked={!a.done} icon={a.icon} uid={aKey} size={104} />
                        <div className="trophy-name">{a.name}</div>
                        <div className="trophy-group-tag">{a.group}</div>
                        {!a.done && <span className="trophy-lock">🔒</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}

        <div className="trophy-foot">// ALL TROPHIES · 数据可在 events.ts 单一文件中维护</div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} accent={detailTier?.glow}>
        {selected && (
          <div className="detail-hero trophy-detail">
            <div className="trophy-detail-art">
              <Trophy
                tier={selected.tier || "bronze"}
                locked={!selected.done}
                icon={selected.icon}
                uid={`detail-${selected.group}-${selected.name}`}
                size={130}
              />
            </div>
            <div className="detail-role" style={{ color: detailTier?.color }}>
              {detailTier?.en} TROPHY · {detailTier?.label}级别
            </div>
            <h2 className="detail-title">{selected.name}</h2>
            <p className="detail-tagline">{selected.description}</p>
            <div className="detail-divider" />
            <div className="detail-body">
              {(selected.detail && selected.detail.length > 0)
                ? selected.detail.map((p, i) => <p key={i}>{p}</p>)
                : <p>{selected.done ? "这枚奖杯已经点亮。" : "这枚奖杯尚未点亮，继续前进吧。"}</p>}
            </div>
            <div className="trophy-detail-meta">
              <span>归属：{selected.group}</span>
              <span>状态：{selected.done ? (selected.date ? `已解锁 ${selected.date}` : "已解锁") : (selected.progress || "未解锁")}</span>
            </div>
            <div className="detail-foot">// TROPHY FILE · {detailTier?.en}</div>
          </div>
        )}
      </Modal>
    </main>
  );
}
