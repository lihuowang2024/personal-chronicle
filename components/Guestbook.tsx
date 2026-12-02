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
const LS_VISITS = "chronicle_gb_visits_v1"; // 本机访问次数（只统计当前浏览器，不代表全站访客）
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

// 未来风 / 像素风的「小物件与风景」像素图案库。
// 每张头像由 seed 确定性选定一个图案 + 一套霓虹配色，是可辨认的图形，不是随机噪点。
type Ink = "a" | "b" | "c" | "w";
type Painter = (x: number, y: number) => Ink | null;
interface Sprite { en: string; name: string; paint: Painter; }

const inCircle = (x: number, y: number, cx: number, cy: number, r: number) =>
  (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;

const CITY_H = [3, 5, 4, 7, 6, 9, 5, 8, 4, 6, 3, 5];

const SPRITES: Sprite[] = [
  { // 机器人头
    en: "ROBOT", name: "机器人",
    paint: (x, y) => {
      if ((y === 0 || y === 1) && (x === 3 || x === 8)) return "c";
      if (y >= 2 && y <= 7 && x >= 1 && x <= 10) {
        if (y === 2 || y === 7 || x === 1 || x === 10) return "b";
        if (y === 4 && (x === 3 || x === 4 || x === 7 || x === 8)) return "w";
        if (y === 6 && x >= 4 && x <= 7) return "c";
        return "a";
      }
      return null;
    },
  },
  { // 带环星球
    en: "PLANET", name: "星球",
    paint: (x, y) => {
      const dx = x - 5.5, dy = y - 5.5, d2 = dx * dx + dy * dy;
      if (Math.abs(dy * 0.85 + dx * 0.5) < 0.9 && d2 > 10 && d2 < 42) return "c";
      if (d2 <= 10.5) {
        if (dx < -0.5 && dy < -0.5) return "w";
        if (dy > 1.2 || dx < -1.5) return "b";
        return "a";
      }
      if ((x === 1 && y === 1) || (x === 10 && y === 2) || (x === 2 && y === 10)) return "w";
      return null;
    },
  },
  { // 山与月
    en: "MOUNTAIN", name: "山月",
    paint: (x, y) => {
      if (inCircle(x, y, 8.5, 3, 1.7)) return (x >= 9 || y <= 2) ? "w" : "c";
      const h = Math.max(6 - Math.abs(x - 3) * 1.25, 5 - Math.abs(x - 8.5) * 1.05, 0);
      if (y >= 11 - h) {
        if (h > 2 && y <= 11 - h + 0.7) return "w";
        return (x + y) % 4 === 0 ? "b" : "a";
      }
      if (y === 11) return "c";
      return null;
    },
  },
  { // 霓虹城市天际线
    en: "NEON CITY", name: "城市",
    paint: (x, y) => {
      const top = 11 - CITY_H[x];
      if (y >= top) {
        if (y === top) return "b";
        if ((x * 3 + y * 5) % 4 === 0 && y < 11) return "w";
        return "a";
      }
      if (y < 4 && (x * 7 + y * 3) % 13 === 0) return "c";
      return null;
    },
  },
  { // 火箭
    en: "ROCKET", name: "火箭",
    paint: (x, y) => {
      if (x >= 4 && x <= 7) {
        if (y === 2) return (x === 5 || x === 6) ? "a" : null;
        if (y === 3) return "a";
        if (y >= 4 && y <= 9) {
          if (y === 5 && (x === 5 || x === 6)) return "w";
          return "a";
        }
        if (y === 10) return "c";
        if (y === 11 && (x === 5 || x === 6)) return "w";
      }
      if ((x === 3 || x === 8) && y >= 7 && y <= 9) return "b";
      if ((x === 2 || x === 9) && y === 9) return "c";
      return null;
    },
  },
  { // 飞碟与光束
    en: "UFO", name: "飞碟",
    paint: (x, y) => {
      if (y >= 2 && y <= 4 && inCircle(x, y, 5.5, 4.6, 1.9)) return "w";
      if (y === 5 && x >= 2 && x <= 9) return "b";
      if (y === 6 && x >= 1 && x <= 10) return "a";
      if (y === 7 && x >= 2 && x <= 9) return (x === 3 || x === 5 || x === 8) ? "w" : "c";
      if (y >= 8 && y <= 11 && Math.abs(x - 5.5) <= (y - 7) * 0.85 + 0.5) return "b";
      return null;
    },
  },
  { // 电子芯片
    en: "CHIP", name: "芯片",
    paint: (x, y) => {
      if (x >= 3 && x <= 8 && y >= 3 && y <= 8) {
        if (x >= 4 && x <= 7 && y >= 4 && y <= 7) return (x + y) % 3 === 0 ? "b" : "a";
        return "c";
      }
      if ((y === 1 || y === 10) && x >= 4 && x <= 7 && x % 2 === 0) return "c";
      if ((x === 1 || x === 10) && y >= 4 && y <= 7 && y % 2 === 0) return "c";
      return null;
    },
  },
  { // 磁带
    en: "CASSETTE", name: "磁带",
    paint: (x, y) => {
      if (x >= 1 && x <= 10 && y >= 2 && y <= 9) {
        if (y === 2 || y === 9 || x === 1 || x === 10) return "b";
        if (y === 3 && x >= 2 && x <= 9) return "w";
        if (inCircle(x, y, 4, 6.5, 1.5) || inCircle(x, y, 7.5, 6.5, 1.5)) return "c";
        return "a";
      }
      return null;
    },
  },
  { // 终端显示器
    en: "TERMINAL", name: "终端",
    paint: (x, y) => {
      if (x >= 1 && x <= 10 && y >= 1 && y <= 8) {
        if (x === 1 || x === 10 || y === 1 || y === 8) return "b";
        if (y === 3 && x === 3) return "w";
        if (y >= 3 && y <= 6 && x >= 3 && x <= 3 + ((y * 3 + x) % 5)) return "a";
        return null;
      }
      if (y === 9 && (x === 5 || x === 6)) return "b";
      if (y === 10 && x >= 3 && x <= 8) return "c";
      return null;
    },
  },
  { // 水晶 / 宝石
    en: "CRYSTAL", name: "水晶",
    paint: (x, y) => {
      if (y >= 1 && y <= 10) {
        const half = y <= 6 ? (y - 1) * 0.95 : (10 - y) * 1.15;
        if (Math.abs(x - 5.5) <= half) {
          if (Math.abs(x - 5.5) < 0.7) return "w";
          return x < 5 ? "a" : "b";
        }
      }
      return null;
    },
  },
  { // 卫星
    en: "SATELLITE", name: "卫星",
    paint: (x, y) => {
      if (x >= 5 && x <= 6 && y >= 4 && y <= 7) return "b";
      if (((x >= 1 && x <= 4) || (x >= 7 && x <= 10)) && y >= 4 && y <= 7) return (x + y) % 2 === 0 ? "a" : "c";
      if (y === 3 && x >= 4 && x <= 7) return "c";
      if (y === 2 && (x === 5 || x === 6)) return "w";
      return null;
    },
  },
  { // 星芒
    en: "STAR", name: "星芒",
    paint: (x, y) => {
      const ax = Math.abs(x - 5.5), ay = Math.abs(y - 5.5);
      if ((ax <= 0.6 && ay <= 3.2) || (ay <= 0.6 && ax <= 3.2)) return "w";
      if (ax <= 1.4 && ay <= 1.4) return "a";
      if ((x === 1 && y === 1) || (x === 10 && y === 2) || (x === 1 && y === 10) || (x === 10 && y === 10)) return "c";
      return null;
    },
  },
  { // 云与闪电
    en: "STORM", name: "雷雨云",
    paint: (x, y) => {
      if (y <= 6 && (inCircle(x, y, 4, 4, 2) || inCircle(x, y, 7.5, 4, 1.9) || inCircle(x, y, 5.5, 3, 1.8))) {
        return y <= 3 ? "w" : "a";
      }
      if ((y === 7 && x >= 5 && x <= 7) || (y === 8 && x >= 4 && x <= 6) || (y === 9 && x >= 5 && x <= 6) || (y === 10 && x === 5)) return "c";
      return null;
    },
  },
];

function spriteFor(seed: number): Sprite {
  return SPRITES[Math.abs(Math.trunc(seed)) % SPRITES.length];
}

function inkColor(k: Ink, pal: (typeof PALETTES)[number]): string {
  if (k === "w") return "#f2f8ff";
  if (k === "a") return pal.a;
  if (k === "b") return pal.b;
  return pal.c;
}

// 12x12 像素图案：同一 seed 永远生成同一枚图标
function buildAvatar(seed: number, style: number) {
  const pal = PALETTES[((style % 4) + 4) % 4];
  const sprite = spriteFor(seed);
  const cells: { x: number; y: number; color: string }[] = [];
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < 12; x++) {
      const ink = sprite.paint(x, y);
      if (!ink) continue;
      cells.push({ x, y, color: inkColor(ink, pal) });
    }
  }
  return { pal, cells };
}

function CyberAvatar({ seed, style }: { seed: number; style: number }) {
  const { pal, cells } = useMemo(() => buildAvatar(seed, style), [seed, style]);
  return (
    <svg viewBox="0 0 12 12" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="12" height="12" fill={pal.bg} />
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width="1" height="1" fill={c.color} />
      ))}
      <rect x="0" y={Math.abs(seed) % 12} width="12" height="1" fill="#ffffff" opacity="0.06" />
      <rect x="0" y="0" width="0.8" height="0.8" fill={pal.b} />
      <rect x="11.2" y="0" width="0.8" height="0.8" fill={pal.a} />
      <rect x="0" y="11.2" width="0.8" height="0.8" fill={pal.a} />
      <rect x="11.2" y="11.2" width="0.8" height="0.8" fill={pal.b} />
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

function fmtClock(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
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
  const [visits, setVisits] = useState(0);
  const [lastSync, setLastSync] = useState("—");

  useEffect(() => {
    let alive = true;
    // 本机访问计数：只统计当前浏览器，明确标注，不冒充全站访客数
    try {
      const n = Number(localStorage.getItem(LS_VISITS) || "0") + 1;
      localStorage.setItem(LS_VISITS, String(n));
      if (alive) setVisits(n);
    } catch {
      /* 隐私模式忽略 */
    }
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
        setLastSync(fmtClock(Date.now()));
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

      {/* 状态灯：全部为真实可测数据，不编造全站访客数 */}
      <div className="gb-status" role="group" aria-label="留言墙状态">
        <div className={`gb-status-cell ${sync.startsWith("SYNCED") ? "ok" : sync.startsWith("OFFLINE") ? "err" : "wait"}`}>
          <span className="gb-status-lamp" aria-hidden="true" />
          <div className="gb-status-text">
            <small>SIGNAL LINK / 云端链路</small>
            <b>{sync}</b>
          </div>
        </div>
        <div className="gb-status-cell">
          <span className="gb-status-ico" aria-hidden="true">✉</span>
          <div className="gb-status-text">
            <small>RECEIVED / 已接收信号</small>
            <b>{messages.length} 条</b>
          </div>
        </div>
        <div className="gb-status-cell">
          <span className="gb-status-ico" aria-hidden="true">⌂</span>
          <div className="gb-status-text">
            <small>LOCAL VISITS / 本机来访</small>
            <b>{visits} 次</b>
          </div>
        </div>
        <div className="gb-status-cell">
          <span className="gb-status-ico" aria-hidden="true">⟳</span>
          <div className="gb-status-text">
            <small>LAST SYNC / 最近同步</small>
            <b>{lastSync}</b>
          </div>
        </div>
      </div>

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
            // 系统为每条信号分配一枚未来像素图标（小物件 / 风景），由编号确定、不再变化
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
                  <div className="gb-avatar" title={`${spriteFor(m.seed).name} · ${STYLE_NAMES[m.style]}`}>
                    <CyberAvatar seed={m.seed} style={m.style} />
                  </div>
                  <div className="gb-card-body">
                    <div className="gb-card-top">
                      <span className="gb-nick">{m.nick}</span>
                      <span className="gb-style">{spriteFor(m.seed).en} · {STYLE_NAMES[m.style]}</span>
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
