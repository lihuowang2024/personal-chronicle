"use client";

import { useEffect, useRef, useState } from "react";
import {
  changelog, versionFor, achievementGroups, identities, personalities,
  gameLevels, friendSites,
} from "@/data/events";
import { collectibles } from "@/data/vault";
import { blogPosts } from "@/data/blog";
import { seedMessages } from "@/data/seedMessages";

// 与留言墙共用的云端信箱（只读，用于统计已登记信号数）
const BOARD_URL = "https://api.restful-api.dev/objects/ff808181a2289a8e01a2351057274a6d";

const achTotal = achievementGroups.reduce((n, g) => n + g.achievements.length, 0);
const achDone = achievementGroups.reduce((n, g) => n + g.achievements.filter((a) => a.done).length, 0);
const achPct = achTotal ? Math.round((achDone / achTotal) * 100) : 0;
const R = 52;
const CIRC = 2 * Math.PI * R;

/** 数字上电滚动：SSR 输出真实值，挂载后从 0 滚到目标，无 hydration 差异 */
function SdNum({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const dur = 880;
    const t0 = performance.now();
    const run = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = `${prefix}${Math.round(value * eased)}${suffix}`;
      if (k < 1) raf = requestAnimationFrame(run);
    };
    el.textContent = `${prefix}0${suffix}`;
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [value, prefix, suffix]);
  return <b ref={ref}>{prefix}{value}{suffix}</b>;
}

export default function SystemDashboard() {
  const [signals, setSignals] = useState<number | null>(null);
  const [linkOk, setLinkOk] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(BOARD_URL, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        const list = j?.data?.messages;
        if (!alive) return;
        if (Array.isArray(list)) {
          setSignals(Math.max(list.length, seedMessages.length));
          setLinkOk(true);
        } else {
          setSignals(seedMessages.length);
        }
      })
      .catch(() => {
        if (alive) setSignals(seedMessages.length); // 离线时退回仓库种子备份
      });
    return () => { alive = false; };
  }, []);

  const version = versionFor(changelog.length);

  const cells: Array<{ label: string; en: string; value: number; suffix?: string; tone: string; raw?: string }> = [
    { label: "改动记录", en: "COMMITS", value: changelog.length, suffix: " 次", tone: "cyan" },
    { label: "成就点亮", en: "ACHIEVEMENTS", value: achDone, suffix: ` / ${achTotal}`, tone: "gold" },
    { label: "身份档案", en: "IDENTITIES", value: identities.length, suffix: " 张", tone: "purple" },
    { label: "人格牌", en: "PERSONALITIES", value: personalities.length, suffix: " 张", tone: "pink" },
    { label: "消消乐关卡", en: "GAME LEVELS", value: gameLevels.length, suffix: " 关", tone: "red" },
    { label: "藏馆藏品", en: "COLLECTIBLES", value: collectibles.length, suffix: " 件", tone: "orange" },
    { label: "随笔日记", en: "BLOG POSTS", value: blogPosts.length, suffix: " 篇", tone: "green" },
    { label: "留言信号", en: "SIGNALS", value: signals ?? seedMessages.length, suffix: " 条", tone: "blue" },
    { label: "友情站点", en: "FRIEND SITES", value: friendSites.length, suffix: " 座", tone: "cyan" },
  ];

  return (
    <section className="section container sd-section" id="dashboard">
      <div className="section-head">
        <span className="section-index">SYS /</span>
        <h2 className="section-title">站点<span>状态</span></h2>
        <span className="section-sub">SYSTEM DASHBOARD · 实时数据总览</span>
      </div>
      <div className="section-line" />

      <div className="sd-panel">
        <span className="sd-corner sd-c-tl" /><span className="sd-corner sd-c-tr" />
        <span className="sd-corner sd-c-bl" /><span className="sd-corner sd-c-br" />

        <div className="sd-head">
          <span className="sd-head-code">// SYSTEM STATUS MONITOR · 状态监视器</span>
          <div className="sd-lamps">
            <span className="sd-lamp"><i /> SYSTEM ONLINE</span>
            <span className="sd-lamp"><i /> INDEX ONLINE</span>
            <span className={`sd-lamp ${linkOk ? "" : "dim"}`}><i /> {linkOk ? "SIGNAL LINKED" : "SIGNAL STANDBY"}</span>
          </div>
        </div>

        <div className="sd-body">
          {/* 成就完成度环形仪表 */}
          <div className="sd-ring-wrap">
            <div className="sd-ring">
              <svg viewBox="0 0 130 130" aria-hidden="true">
                <circle className="sd-ring-track" cx="65" cy="65" r={R} />
                <circle
                  className="sd-ring-value" cx="65" cy="65" r={R}
                  strokeDasharray={CIRC}
                  strokeDashoffset={CIRC}
                  style={{ "--target": CIRC * (1 - achPct / 100) } as React.CSSProperties}
                />
              </svg>
              <div className="sd-ring-center">
                <strong><SdNum value={achPct} suffix="%" /></strong>
                <small>成就完成度</small>
              </div>
            </div>
            <div className="sd-version">
              <span>CURRENT BUILD</span>
              <b>{version}</b>
            </div>
          </div>

          {/* 数据格 */}
          <div className="sd-grid">
            {cells.map((c, i) => (
              <div className={`sd-cell tone-${c.tone}`} key={c.en} style={{ animationDelay: `${i * 55}ms` }}>
                <span className="sd-cell-led" />
                <small>{c.en}</small>
                <div className="sd-cell-value"><SdNum value={c.value} suffix={c.suffix} /></div>
                <span className="sd-cell-label">{c.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sd-foot">
          <span>// 全部数字取自本站数据文件与云端信箱；未接入的内容按 0 显示，不做估算或补写。</span>
          <span className="sd-foot-blink">● LIVE</span>
        </div>
      </div>
    </section>
  );
}
