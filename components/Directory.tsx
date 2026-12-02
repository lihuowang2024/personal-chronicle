"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/events";

// 原生链接：显式带上 basePath 与尾斜杠，点击即跳转，不依赖客户端路由状态
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

// 目录 12 个入口：每个都对应真实存在的板块或页面
const items = [
  { label: "首页",     en: "HOME",           href: `${base}/#top`,           icon: "⌂" },
  { label: "身份",     en: "IDENTITIES",     href: `${base}/#identities`,    icon: "◈" },
  { label: "人格",     en: "PERSONALITIES",  href: `${base}/#personalities`, icon: "♠" },
  { label: "游戏",     en: "GAME",           href: `${base}/#game`,          icon: "▣" },
  { label: "动态",     en: "TIMELINE",       href: `${base}/#timeline`,      icon: "≡" },
  { label: "成就",     en: "ACHIEVEMENTS",   href: `${base}/#achievements`,  icon: "★" },
  { label: "关于本站", en: "ABOUT",          href: `${base}/#about`,         icon: "ⓘ" },
  { label: "更新日志", en: "CHANGELOG",      href: `${base}/changelog/`,     icon: "⟳" },
  { label: "留言板",   en: "GUESTBOOK",      href: `${base}/#guestbook`,     icon: "✎" },
  { label: "霓虹藏馆", en: "NEON VAULT",     href: `${base}/vault/`,         icon: "▤" },
  { label: "博客",     en: "BLOG",           href: `${base}/blog/`,          icon: "▦" },
  { label: "站点状态", en: "SYSTEM STATUS",  href: `${base}/#dashboard`,     icon: "◉" },
];

export default function Directory() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className={`nav-logo dir-trigger ${open ? "active" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="打开站点目录"
      >
        ⬡ {profile.title}<span className="dir-trigger-mark">☰</span>
      </button>

      {open && (
        <>
          <div className="dir-backdrop" onClick={() => setOpen(false)} role="presentation" />
          <nav className="dir-panel" aria-label="站点目录">
            <div className="dir-corner top-left" />
            <div className="dir-corner top-right" />
            <div className="dir-corner bottom-left" />
            <div className="dir-corner bottom-right" />
            <div className="dir-head">
              <div>
                <span className="dir-head-code">// DIRECTORY · 站点目录</span>
                <span className="dir-head-sub">SECURE NAVIGATION · {items.length} ENTRIES</span>
              </div>
              <button className="dir-close" onClick={() => setOpen(false)} aria-label="关闭目录">✕</button>
            </div>
            <div className="dir-scan" />
            <ul
              className="dir-list"
              tabIndex={0}
              aria-label="站点目录入口，可上下滚动"
            >
              {items.map((it, i) => (
                <li key={it.href}>
                  <a
                    href={it.href}
                    className={`dir-link ${it.label === "霓虹藏馆" ? "dir-link-vault" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    <span className="dir-no">{String(i + 1).padStart(2, "0")}</span>
                    <span className="dir-icon">{it.icon}</span>
                    <span className="dir-text"><b>{it.label}</b><small>{it.en}</small></span>
                    <span className="dir-arrow">↗</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="dir-foot">
              <span className="dir-led" /> LINK ONLINE · {profile.motto}
              <span className="dir-scroll-hint" aria-hidden="true">↕ 列表可上下滑动</span>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
