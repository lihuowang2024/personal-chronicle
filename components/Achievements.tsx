"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";
import { achievementGroups, SECRET_CODE, type Achievement, type AchievementGroup } from "@/data/events";

type Detail = {
  name: string; icon: string; description: string; accent: string;
  lines: string[]; meta?: string; unlocked?: boolean; date?: string;
};

const BURST = Array.from({ length: 12 }, (_, i) => i);

export default function Achievements() {
  const router = useRouter();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [keyModal, setKeyModal] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  // 点亮庆祝：一次性动画 + 底部提示条
  const [celebrate, setCelebrate] = useState<{ name: string; date?: string; key: number } | null>(null);
  const celebrateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 已解锁徽章首次滚入视口时依次点亮
  const [lit, setLit] = useState<string[]>([]);

  const total = achievementGroups.reduce((n, g) => n + g.achievements.length, 0);
  const done = achievementGroups.reduce((n, g) => n + g.achievements.filter((a) => a.done).length, 0);
  const percent = total ? Math.round((done / total) * 100) : 0;

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".achievement.done"));
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      setLit(nodes.map((n) => n.dataset.achKey || "").filter(Boolean));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const key = (e.target as HTMLElement).dataset.achKey;
        if (key) setLit((prev) => (prev.includes(key) ? prev : [...prev, key]));
        io.unobserve(e.target);
      });
    }, { threshold: 0.35 });
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  useEffect(() => () => {
    if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
  }, []);

  const openAchievement = (a: Achievement) => {
    setDetail({
      name: a.name,
      icon: a.icon,
      description: a.description,
      accent: a.done ? "#22d3ee" : "#a78bfa",
      lines: a.detail || [
        a.done ? "这枚徽章已经点亮。" : "这枚徽章还未解锁。",
        "更多细节暂未接入。"
      ],
      meta: a.done ? a.date ? `已解锁 ${a.date}` : "已解锁" : a.progress || "未解锁",
      unlocked: a.done,
      date: a.date,
    });
    if (a.done) {
      setCelebrate({ name: a.name, date: a.date, key: Date.now() });
      if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
      celebrateTimer.current = setTimeout(() => setCelebrate(null), 2000);
    } else {
      // 打开未解锁档案时清掉上一个成就的点亮动画与提示，避免误显示
      if (celebrateTimer.current) clearTimeout(celebrateTimer.current);
      setCelebrate(null);
    }
  };

  const submitCode = () => {
    if (code.trim() === SECRET_CODE) {
      sessionStorage.setItem("chronicle_secret", "unlocked");
      setKeyModal(false);
      setError(false);
      setCode("");
      router.push("/secret");
    } else {
      setError(true);
    }
  };

  return (
    <section className="section container" id="achievements">
      <div className="section-head">
        <span className="section-index">04 /</span>
        <h2 className="section-title">成就<span>墙</span></h2>
        <span className="section-sub">点击徽章查看 · 有些尚未解锁</span>
      </div>
      <div className="section-line" />

      <div className="achievement-summary">
        <div className="achievement-ring">
          <div><strong>{percent}%</strong><br /><small>已完成</small></div>
        </div>
        <div className="achievement-summary-text">
          <h3>ACHIEVEMENT LOG · 成就日志</h3>
          <p>和时间较劲，把一个个「未完成」变成「已解锁」。已点亮 {done} / {total} 枚徽章。</p>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div>
          <Link href="/trophies" className="trophy-entry">
            <span className="trophy-entry-icon">🏆</span>
            <span>进入奖杯架</span>
            <span className="trophy-entry-arrow">→</span>
          </Link>
        </div>
      </div>

      {achievementGroups.map((group: AchievementGroup) => {
        const groupDone = group.achievements.filter((a) => a.done).length;
        const isHiddenGroup = group.name === "隐藏";
        return (
          <div key={group.name} className="achievement-group">
            <div className="group-head">
              <span className="group-icon">{group.icon}</span>
              <span className="group-name">{group.name}</span>
              <span className="group-sub">/ {group.subtitle}</span>
              <span className="group-count">{isHiddenGroup ? "密钥解锁" : `${groupDone} / ${group.achievements.length}`}</span>
            </div>
            <div className="group-grid">
              {group.achievements.map((a, i) => {
                const key = `${a.name}-${i}`;
                const isCelebrating = celebrate?.name === a.name;
                return (
                  <button
                    key={key}
                    data-ach-key={key}
                    className={`achievement ${a.done ? "done" : ""} ${lit.includes(key) ? "is-lit" : ""} ${isCelebrating ? "celebrating" : ""}`}
                    style={{ animationDelay: `${Math.min(i * 45, 300)}ms` }}
                    onClick={() => openAchievement(a)}
                  >
                    {a.done && (
                      <>
                        <span className="ach-halo" aria-hidden="true" />
                        <span className="ach-sweep" aria-hidden="true" />
                      </>
                    )}
                    {isCelebrating && (
                      <span className="ach-burst" aria-hidden="true">
                        {BURST.map((n) => (
                          <i key={n} style={{ "--a": `${n * (360 / BURST.length)}deg` } as React.CSSProperties} />
                        ))}
                      </span>
                    )}
                    <div className="badge">{a.icon}</div>
                    <div className="ach-name">{a.name}</div>
                    <div className="ach-desc">{a.description}</div>
                    <div className="ach-meta">{a.done ? a.date ? `已解锁 ${a.date}` : "已解锁" : a.progress || "未解锁"}</div>
                  </button>
                );
              })}
              {isHiddenGroup && (
                <button className="achievement key-achievement" onClick={() => { setKeyModal(true); setError(false); setCode(""); }}>
                  <div className="badge key-badge">🔑</div>
                  <div className="ach-name">输入密钥</div>
                  <div className="ach-desc">解锁隐藏成就</div>
                  <div className="ach-meta">ACCESS KEY</div>
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* 成就点亮提示条 */}
      <div className={`ach-toast ${celebrate ? "show" : ""}`} role="status" aria-live="polite">
        {celebrate && (
          <div className="ach-toast-inner" key={celebrate.key}>
            <span className="ach-toast-icon">✦</span>
            <div className="ach-toast-body">
              <b>ACHIEVEMENT UNLOCKED · 成就已点亮</b>
              <span>{celebrate.name}{celebrate.date ? ` · 解锁于 ${celebrate.date}` : ""}</span>
            </div>
            <span className="ach-toast-bar" />
          </div>
        )}
      </div>

      {/* 成就详情弹窗 */}
      <Modal open={!!detail} onClose={() => setDetail(null)} accent={detail?.accent}>
        {detail && (
          <div className="detail-hero">
            <div className="detail-icon" style={{ borderColor: detail.accent, boxShadow: `0 0 26px ${detail.accent}66` }}>{detail.icon}</div>
            {detail.unlocked && (
              <div className="ach-unlock-seal" style={{ "--seal": detail.accent } as React.CSSProperties}>
                <span className="ach-seal-ring" />
                <span className="ach-seal-star">✦</span>
                <span className="ach-seal-text">UNLOCKED</span>
              </div>
            )}
            <div className="detail-role">ACHIEVEMENT · 成就档案</div>
            <h2 className="detail-title">{detail.name}</h2>
            <p className="detail-tagline">{detail.description}</p>
            <div className="detail-divider" />
            <div className="detail-body">{detail.lines.map((p, i) => <p key={i}>{p}</p>)}</div>
            <div className="detail-foot">// {detail.meta}</div>
          </div>
        )}
      </Modal>

      {/* 密钥输入弹窗 */}
      <Modal open={keyModal} onClose={() => setKeyModal(false)} accent="#ef4444" wide>
        <div className="key-modal">
          <div className="key-symbol">🔐</div>
          <div className="detail-role" style={{ color: "#ef4444" }}>RESTRICTED ACCESS · 受限访问</div>
          <h2 className="detail-title">隐藏成就密钥</h2>
          <p className="detail-tagline">请输入访问密钥以查看隐藏成就。</p>
          <div className="key-input-wrap">
            <input
              type="password"
              inputMode="numeric"
              className="key-input"
              placeholder="• • • • • •"
              value={code}
              maxLength={12}
              onChange={(e) => { setCode(e.target.value); setError(false); }}
              onKeyDown={(e) => { if (e.key === "Enter") submitCode(); }}
              aria-label="访问密钥"
            />
          </div>
          {error && <div className="key-error">⚠ 警告:您未获得最高权限</div>}
          <button className="key-submit" onClick={submitCode}>确认访问 <span>→</span></button>
          <div className="detail-foot">// ENCRYPTED · 需要6位密钥</div>
        </div>
      </Modal>
    </section>
  );
}
