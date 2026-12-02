"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { seedMessages, type GuestMessage } from "@/data/seedMessages";

// 云端留言板：公共 REST 存储（CORS 全开、无需密钥）中的一个固定对象。
// 留言以数组形式存于该对象的 data.messages，所有访客读写同一份数据。
const API = "https://api.restful-api.dev/objects";
const BOARD_ID = "ff808181a2289a8e01a2351057274a6d";
const BOARD_NAME = "chronicle-guestbook-board";
const SITE = "personal-chronicle";
const BOARD_URL = `${API}/${BOARD_ID}`;
const MAX_MESSAGES = 80;

const LS_CACHE = "chronicle_gb_cache_v1";
const LS_PENDING = "chronicle_gb_pending_v1";
const LS_LAST = "chronicle_gb_last_v1";
const COOLDOWN = 15000;

const STYLE_NAMES = ["CYBERPUNK", "ELECTRONIC", "FUTURE", "PIXEL"] as const;

// 四种赛博头像配色：赛博朋克 / 电子 / 未来 / 像素
const PALETTES = [
  { bg: "#12071f", a: "#ff2fb9", b: "#22d3ee", c: "#7c3aed" },
  { bg: "#03160f", a: "#39ff88", b: "#d8ff3e", c: "#0ea5a5" },
  { bg: "#081033", a: "#4d7cff", b: "#a78bfa", c: "#22d3ee" },
  { bg: "#1a1030", a: "#ffd23f", b: "#ff5d5d", c: "#4ade80" },
];

type Msg = GuestMessage & { key: string };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 8x8 左右镜像像素矩阵：同一 seed 永远生成同一张头像
function buildAvatar(seed: number) {
  const r = rng(seed);
  const style = ((seed % 4) + 4) % 4;
  const pal = PALETTES[style];
  const cells: { x: number; y: number; color: string }[] = [];
  const glitchRow = (seed % 6) + 1;

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 4; x++) {
      const isEye = y === 2 && (x === 1 || x === 2);
      let on = r() > 0.5;
      if (isEye) on = true;
      if (style === 1 && y % 3 === 0 && r() > 0.45) on = true; // 电路横线
      if (style === 0 && y === glitchRow && r() > 0.18) on = true; // 故障行
      if (style === 3 && r() > 0.72) on = !on; // 像素抖动
      if (!on) continue;

      const pick = r();
      const color = pick > 0.84 ? pal.c : pick > 0.46 ? pal.a : pal.b;
      const left = isEye ? "#ffffff" : color;
      const right = isEye ? "#ffffff" : r() > 0.78 ? pal.c : color;
      cells.push({ x, y, color: left });
      cells.push({ x: 7 - x, y, color: right });
    }
  }
  return { pal, style, cells };
}

function CyberAvatar({ seed }: { seed: number }) {
  const { pal, cells } = useMemo(() => buildAvatar(seed), [seed]);
  return (
    <svg viewBox="0 0 8 8" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill={pal.bg} />
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="1" height="1" fill={c.color} />
      ))}
      <rect x="0" y={seed % 8} width="8" height="1" fill="#ffffff" opacity="0.07" />
      <rect x="0" y="0" width="0.6" height="0.6" fill={pal.b} />
      <rect x="7.4" y="0" width="0.6" height="0.6" fill={pal.a} />
      <rect x="0" y="7.4" width="0.6" height="0.6" fill={pal.a} />
      <rect x="7.4" y="7.4" width="0.6" height="0.6" fill={pal.b} />
    </svg>
  );
}

function fromMsg(d: unknown): Msg | null {
  if (!d || typeof d !== "object") return null;
  const x = d as Record<string, unknown>;
  const text = typeof x.text === "string" ? x.text.slice(0, 200) : "";
  const ts = Number(x.ts);
  if (!text || !Number.isFinite(ts)) return null;
  const seed = Number(x.seed) || 1;
  return {
    id: "",
    nick: typeof x.nick === "string" && x.nick.trim() ? x.nick.slice(0, 20) : "匿名访客",
    text,
    seed,
    style: (((Number(x.style) || 0) % 4) + 4) % 4,
    ts,
    key: `${ts}-${seed}`,
  };
}

function dedupe(list: Msg[]): Msg[] {
  const m = new Map<string, Msg>();
  for (const x of list) if (!m.has(x.key)) m.set(x.key, x);
  return Array.from(m.values()).sort((a, b) => b.ts - a.ts);
}

function payloadOf(m: Msg) {
  return { nick: m.nick, text: m.text, seed: m.seed, style: m.style, ts: m.ts };
}

function readLS(key: string): Msg[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(v)) return [];
    return v
      .filter((x) => x && typeof x.text === "string" && typeof x.ts === "number")
      .map((x) => ({ ...x, id: x.id || "", key: x.key || `${x.ts}-${x.seed}` }));
  } catch {
    return [];
  }
}

function writeLS(key: string, v: Msg[]) {
  try {
    localStorage.setItem(key, JSON.stringify(v.slice(0, MAX_MESSAGES)));
  } catch {
    /* 隐私模式下 localStorage 不可用，忽略 */
  }
}

async function fetchBoard(): Promise<unknown[]> {
  const r = await fetch(BOARD_URL, { cache: "no-store" });
  if (!r.ok) throw new Error("network");
  const board = await r.json();
  const list = board?.data?.messages;
  return Array.isArray(list) ? list : [];
}

async function putBoard(messages: unknown[]) {
  const r = await fetch(BOARD_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: BOARD_NAME, data: { site: SITE, v: 1, messages: messages.slice(-MAX_MESSAGES) } }),
  });
  if (!r.ok) throw new Error("upload failed");
}

function fmtTime(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function Guestbook() {
  // 首屏保持空列表：种子留言里的时间戳按本地时区格式化，
  // 若参与服务端渲染会与浏览器产生 hydration 文本差异，故统一放到挂载后合并。
  const [messages, setMessages] = useState<Msg[]>([]);
  const [anon, setAnon] = useState(true);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sync, setSync] = useState("LINKING / 正在连接信号站");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    const seeds = dedupe(
      seedMessages.map((s) => ({ ...s, id: s.id || "", key: s.key || `${s.ts}-${s.seed}` }))
    );
    const pending = readLS(LS_PENDING);
    const cache = readLS(LS_CACHE);
    setMessages((prev) => dedupe([...prev, ...seeds, ...pending, ...cache]));

    (async () => {
      // 补传上次离线时未同步的留言
      if (pending.length) {
        try {
          const list = await fetchBoard();
          const keys = new Set(list.map((x) => {
            const o = x as Record<string, unknown>;
            return `${o?.ts}-${o?.seed}`;
          }));
          const toAdd = pending.filter((m) => !keys.has(m.key)).map(payloadOf);
          if (toAdd.length) await putBoard([...list, ...toAdd]);
          writeLS(LS_PENDING, []);
        } catch {
          /* 仍离线，保留 pending 下次重试 */
        }
      }

      try {
        const list = await fetchBoard();
        const cloud = list.map(fromMsg).filter(Boolean) as Msg[];
        if (!alive) return;
        setMessages((prev) => dedupe([...cloud, ...prev]));
        writeLS(LS_CACHE, cloud.slice(0, MAX_MESSAGES));
        setSync("SYNCED / 云端已连接");
      } catch {
        if (alive) setSync("OFFLINE / 显示本地缓存");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const submit = useCallback(async () => {
    const text = draft.trim();
    if (!text || sending) return;
    const now = Date.now();
    const last = Number(localStorage.getItem(LS_LAST) || "0");
    if (now - last < COOLDOWN) {
      setNotice("信号发射冷却中，请稍等片刻再发送。");
      return;
    }

    const nick = anon ? "匿名访客" : name.trim().slice(0, 20) || "匿名访客";
    const seed = Math.floor(Math.random() * 2147483647) + 1;
    const msg: Msg = {
      id: "",
      nick,
      text: text.slice(0, 200),
      seed,
      style: seed % 4,
      ts: now,
      key: `${now}-${seed}`,
    };

    setDraft("");
    setNotice("");
    setSending(true);
    setMessages((prev) => dedupe([msg, ...prev]));

    try {
      // 读改写：先取最新列表再追加，尽量缩小并发覆盖窗口
      const list = await fetchBoard();
      const keys = new Set(list.map((x) => {
        const o = x as Record<string, unknown>;
        return `${o?.ts}-${o?.seed}`;
      }));
      const next = keys.has(msg.key) ? list : [...list, payloadOf(msg)];
      await putBoard(next);
      localStorage.setItem(LS_LAST, String(Date.now()));
      setNotice("信号已写入云端，所有访客都能看到。");
    } catch {
      writeLS(LS_PENDING, dedupe([msg, ...readLS(LS_PENDING)]));
      setNotice("云端暂时不可达，留言已存本机；下次打开页面会自动补传。");
    } finally {
      setSending(false);
    }
  }, [draft, sending, anon, name]);

  return (
    <section className="section container guestbook" id="guestbook">
      <div className="section-head">
        <span className="section-index">05 /</span>
        <h2 className="section-title">留言<span>墙</span></h2>
        <span className="section-sub">SIGNAL BOARD · 来自其他访客的信号</span>
      </div>
      <div className="section-line" />

      <div className="gb-grid">
        {/* 发射台 */}
        <div className="gb-console">
          <div className="gb-console-head">
            <span className="gb-led" />
            <span>TRANSMIT / 发送信号</span>
            <span className="gb-sync">{sync}</span>
          </div>

          <div className="gb-label">身份模式</div>
          <div className="gb-mode" role="group" aria-label="身份模式">
            <button
              type="button"
              className={anon ? "active" : ""}
              onClick={() => setAnon(true)}
              aria-pressed={anon}
            >
              匿名
            </button>
            <button
              type="button"
              className={!anon ? "active" : ""}
              onClick={() => setAnon(false)}
              aria-pressed={!anon}
            >
              署名
            </button>
          </div>

          {!anon && (
            <input
              className="gb-input"
              type="text"
              value={name}
              maxLength={20}
              placeholder="输入你的昵称"
              aria-label="昵称"
              onChange={(e) => setName(e.target.value)}
            />
          )}

          <div className="gb-label">信号内容</div>
          <textarea
            className="gb-textarea"
            value={draft}
            maxLength={200}
            rows={4}
            placeholder="写点什么，留在这条时间线上……"
            aria-label="留言内容"
            onChange={(e) => setDraft(e.target.value)}
          />

          <div className="gb-console-foot">
            <span className="gb-counter">{draft.length} / 200</span>
            <button
              type="button"
              className="gb-send"
              onClick={submit}
              disabled={sending || !draft.trim()}
            >
              {sending ? "发送中…" : "发送信号 →"}
            </button>
          </div>
          {notice && <div className="gb-notice">{notice}</div>}
          <div className="gb-console-note">
            // 系统将为每条信号随机生成一枚赛博像素身份头像
          </div>
        </div>

        {/* 信号流 */}
        <div className="gb-feed">
          <div className="gb-feed-head">
            <span>RECEIVED SIGNALS / 已接收</span>
            <span className="gb-count">{messages.length} 条</span>
          </div>

          {loading && messages.length === 0 ? (
            <div className="gb-state">正在扫描信号站…</div>
          ) : messages.length === 0 ? (
            <div className="gb-state">尚无信号。来做第一个留下痕迹的人。</div>
          ) : (
            <div className="gb-list">
              {messages.map((m) => (
                <article className="gb-card" key={m.key}>
                  <div className="gb-avatar">
                    <CyberAvatar seed={m.seed} />
                  </div>
                  <div className="gb-card-body">
                    <div className="gb-card-top">
                      <span className="gb-nick">{m.nick}</span>
                      <span className="gb-style">{STYLE_NAMES[m.style]}</span>
                      <time className="gb-time">{fmtTime(m.ts)}</time>
                    </div>
                    <p className="gb-text">{m.text}</p>
                  </div>
                  <span className="gb-id">#{String(m.seed).slice(-5)}</span>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
