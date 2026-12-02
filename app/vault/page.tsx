"use client";

import {
  useCallback, useEffect, useRef, useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import CollectibleArt from "@/components/CollectibleArt";
import { collectibles, vaultStyleInfo, type Collectible, type CollectibleShape } from "@/data/vault";

const LS_KEY = "chronicle-vault-order-v1";
const LONG_PRESS_MS = 350;
const MOVE_TOLERANCE = 10; // 长按达成前允许的手指抖动；超过即视为「浏览页面」而非拖拽
const PER_SHELF = 4;
const allIds = collectibles.map((c) => c.id);
const byId = new Map(collectibles.map((c) => [c.id, c] as const));

const shapeLabel: Record<CollectibleShape, string> = {
  hex: "六棱", diamond: "菱形", circle: "圆形",
  square: "方形", capsule: "胶囊", triangle: "三角",
};

interface DragState {
  id: string;
  from: number;
  x: number;
  y: number;
  hover: number | null;
}

interface PressState {
  id: string;
  from: number;
  startX: number;
  startY: number;
  timer: number | null;
  active: boolean;
  kind: "pointer" | "touch"; // 鼠标 / 触控笔走 Pointer，触屏走原生 Touch
}

// 拖拽虚影与所有装饰层均为 pointer-events:none，可安全命中下方槽位
function slotAt(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y) as HTMLElement | null;
  const slot = el?.closest?.("[data-slot]") as HTMLElement | null;
  const raw = slot?.dataset.slot;
  return raw !== undefined && Number.isFinite(Number(raw)) ? Number(raw) : null;
}

function VaultCamera({ watching }: { watching: boolean }) {
  return (
    <div className={`vault-camera ${watching ? "alert" : ""}`} aria-hidden="true">
      <div className="vault-cam-arm" />
      <div className="vault-cam-body">
        <div className="vault-cam-lens"><i /></div>
        <div className="vault-cam-led" />
      </div>
      <div className="vault-cam-cone" />
      <div className="vault-cam-label">{watching ? "● REC / 监视中" : "○ STANDBY"}</div>
    </div>
  );
}

export default function VaultPage() {
  const [order, setOrder] = useState<string[]>(allIds);
  const [selected, setSelected] = useState<Collectible | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  const dragRef = useRef<DragState | null>(null);
  const pressRef = useRef<PressState | null>(null);
  const suppressClick = useRef(false);

  const setDragBoth = useCallback((next: DragState | null) => {
    dragRef.current = next;
    setDrag(next);
  }, []);

  // 陈列顺序保存在本机：挂载后再读取，避免服务端 / 客户端首屏不一致
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const saved: unknown = JSON.parse(raw);
      if (!Array.isArray(saved)) return;
      const valid = saved.filter((x): x is string => typeof x === "string" && byId.has(x));
      const merged = [...valid, ...allIds.filter((id) => !valid.includes(id))];
      if (merged.length === allIds.length) setOrder(merged);
    } catch { /* 本地数据损坏时保持默认顺序 */ }
  }, []);

  // 结束一次按压：只有「长按已激活」才允许换位
  const finishPress = useCallback(() => {
    const press = pressRef.current;
    if (press && press.timer !== null) window.clearTimeout(press.timer);
    const cur = dragRef.current;
    if (press?.active && cur) {
      // 拖拽结束后吞掉随后合成的 click，避免误开详情
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 400);
      const to = cur.hover;
      if (to !== null && to !== cur.from && to >= 0 && to < allIds.length) {
        setOrder((prev) => {
          if (cur.from >= prev.length || to >= prev.length) return prev;
          const next = [...prev];
          const tmp = next[cur.from];
          next[cur.from] = next[to];
          next[to] = tmp;
          try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch { /* 忽略配额错误 */ }
          return next;
        });
      }
    }
    pressRef.current = null;
    setDragBoth(null);
  }, [setDragBoth]);

  // 开始一次按压候选；350ms 后仍未移动才升级为拖拽
  const beginPress = useCallback((kind: PressState["kind"], id: string, index: number, x: number, y: number) => {
    const press: PressState = {
      id, from: index, startX: x, startY: y,
      timer: null, active: false, kind,
    };
    pressRef.current = press;
    press.timer = window.setTimeout(() => {
      if (pressRef.current !== press) return;
      press.active = true;
      setDragBoth({ id, from: index, x, y, hover: index });
    }, LONG_PRESS_MS);
  }, [setDragBoth]);

  useEffect(() => {
    // 长按未激活时的移动：一旦超过容差就取消候选，完全不拦截 → 页面正常上下滚动
    const beforeActive = (x: number, y: number): boolean => {
      const press = pressRef.current;
      if (!press || press.active) return press?.active ?? false;
      if (Math.abs(x - press.startX) > MOVE_TOLERANCE || Math.abs(y - press.startY) > MOVE_TOLERANCE) {
        if (press.timer !== null) window.clearTimeout(press.timer);
        pressRef.current = null;
      }
      return false;
    };

    const afterActive = (x: number, y: number) => {
      const cur = dragRef.current;
      if (cur) setDragBoth({ ...cur, x, y, hover: slotAt(x, y) });
    };

    // —— 鼠标 / 触控笔：Pointer Events ——
    const onPointerMove = (e: PointerEvent) => {
      const press = pressRef.current;
      if (!press || press.kind !== "pointer") return;
      if (!beforeActive(e.clientX, e.clientY)) return;
      e.preventDefault();
      afterActive(e.clientX, e.clientY);
    };
    const onPointerUp = () => {
      if (pressRef.current?.kind === "pointer") finishPress();
    };

    // —— 触屏：原生 Touch Events（非 passive，仅在长按激活后才可阻止滚动）——
    const onTouchMove = (e: TouchEvent) => {
      const press = pressRef.current;
      if (!press || press.kind !== "touch") return;
      const t = e.touches[0];
      if (!t) return;
      if (!beforeActive(t.clientX, t.clientY)) return; // 未激活 → 不 preventDefault，滚动不受限
      if (e.cancelable) e.preventDefault();              // 已激活 → 阻止滚动，进入拖拽
      afterActive(t.clientX, t.clientY);
    };
    const onTouchEnd = () => {
      if (pressRef.current?.kind === "touch") finishPress();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [finishPress, setDragBoth]);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: string, index: number) => {
    if (e.pointerType === "touch") return; // 触屏交给 onTouchStart，避免双重计时
    if (e.button !== 0) return;
    beginPress("pointer", id, index, e.clientX, e.clientY);
  };

  const onTouchStart = (e: ReactTouchEvent<HTMLButtonElement>, id: string, index: number) => {
    const t = e.touches[0];
    if (!t) return;
    beginPress("touch", id, index, t.clientX, t.clientY);
  };

  const openDetail = (c: Collectible) => {
    if (suppressClick.current) { suppressClick.current = false; return; }
    setSelected(c);
  };

  const items = order.map((id) => byId.get(id)).filter((c): c is Collectible => !!c);
  const rows = Array.from({ length: Math.ceil(items.length / PER_SHELF) }, (_, i) => i * PER_SHELF);
  const watching = drag !== null;
  const counts = {
    wasteland: items.filter((c) => c.style === "wasteland").length,
    cyber: items.filter((c) => c.style === "cyber").length,
    hybrid: items.filter((c) => c.style === "hybrid").length,
  };
  const dragged = drag ? byId.get(drag.id) : null;

  return (
    <main className={`vault-page ${watching ? "is-watching" : ""}`}>
      <div className="trophy-grid-bg" />
      <div className="trophy-cable tc-a" />
      <div className="trophy-cable tc-b" />
      <div className="trophy-cable tc-c" />
      <VaultCamera watching={watching} />

      <div className="container vault-inner">
        <Link href="/" className="trophy-back vault-back">← 返回编年史</Link>

        <header className="vault-header">
          <div className="vault-badge">// NEON VAULT · 霓虹藏馆</div>
          <h1 className="vault-title">霓虹<span>藏馆</span></h1>
          <p className="vault-sub">废土遗物与赛博残件 · 点击查看详情，长按拖动可重新陈列</p>
          <div className="vault-line" />
          <div className="vault-stats">
            <div className="vstat"><strong>{items.length}</strong><span>藏品总数</span></div>
            <div className="vstat"><strong style={{ color: vaultStyleInfo.wasteland.color }}>{counts.wasteland}</strong><span>废土</span></div>
            <div className="vstat"><strong style={{ color: vaultStyleInfo.cyber.color }}>{counts.cyber}</strong><span>赛博朋克</span></div>
            <div className="vstat"><strong style={{ color: vaultStyleInfo.hybrid.color }}>{counts.hybrid}</strong><span>混合改造</span></div>
          </div>
        </header>

        <div className={`vault-notice ${watching ? "alert" : ""}`}>
          <span className="vault-notice-dot" />
          {watching
            ? "⚠ 监控已激活 · 检测到藏品位移，摄像头正在记录"
            : "◈ 页面可自由上下滑动；仅长按藏品约 0.35 秒后才可拖动换位（自动保存在本机）"}
        </div>

        {rows.map((start, row) => (
          <section className="vault-shelf" key={row}>
            <div className="vault-shelf-head">
              <span className="vault-shelf-no">0{row + 1}</span>
              <span className="vault-shelf-name">陈列架 / SHELF</span>
              <span className="vault-shelf-en">SECTOR-{String(row + 1).padStart(2, "0")}</span>
            </div>
            <div className="vault-shelf-items">
              {items.slice(start, start + PER_SHELF).map((c, col) => {
                const index = start + col;
                const isDragging = drag?.from === index;
                const isHover = drag?.hover === index && !isDragging;
                const info = vaultStyleInfo[c.style];
                return (
                  <div
                    key={c.id}
                    data-slot={index}
                    className={`vault-slot ${isDragging ? "dragging" : ""} ${isHover ? "hover" : ""}`}
                  >
                    <button
                      type="button"
                      className={`vault-item shape-${c.shape}`}
                      style={{ "--glow": c.glow, "--style-color": info.color } as CSSProperties}
                      onPointerDown={(e) => onPointerDown(e, c.id, index)}
                      onTouchStart={(e) => onTouchStart(e, c.id, index)}
                      onClick={() => openDetail(c)}
                      aria-label={`查看藏品 ${c.name} 详情，长按可拖动`}
                    >
                      <span className="vault-item-art"><CollectibleArt kind={c.kind} /></span>
                      <span className="vault-item-code">{c.code}</span>
                      <span className="vault-item-name">{c.name}</span>
                      <span className="vault-item-style">{info.label}</span>
                      <span className="vault-item-grip">⠿ 长按拖动</span>
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="vault-shelf-board"><i /><i /><i /></div>
          </section>
        ))}

        <div className="vault-foot">// NEON VAULT · 藏品外观为陈列装饰，收藏故事暂未接入 · 陈列位置保存在本机</div>
      </div>

      {/* 拖拽跟随的藏品虚影 */}
      {drag && dragged && (
        <div className="vault-ghost" style={{ left: drag.x, top: drag.y, ["--glow" as string]: dragged.glow }}>
          <CollectibleArt kind={dragged.kind} size={96} />
        </div>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} accent={selected?.glow}>
        {selected && (
          <div className="detail-hero vault-detail" style={{ ["--glow" as string]: selected.glow }}>
            <div className="vault-detail-art"><CollectibleArt kind={selected.kind} size={128} /></div>
            <div className="detail-role" style={{ color: vaultStyleInfo[selected.style].color }}>
              {selected.code} · {vaultStyleInfo[selected.style].en}
            </div>
            <h2 className="detail-title">{selected.name}</h2>
            <p className="detail-tagline">{selected.desc}</p>
            <div className="detail-divider" />
            <div className="detail-body">
              {selected.detail && selected.detail.length
                ? selected.detail.map((p, i) => <p key={i}>{p}</p>)
                : <p className="vault-detail-empty">该藏品的收藏故事暂未接入 · 内容待补充</p>}
            </div>
            <div className="trophy-detail-meta">
              <span>风格 / {vaultStyleInfo[selected.style].label}</span>
              <span>形态 / {shapeLabel[selected.shape]}</span>
              <span>状态 / 已陈列</span>
            </div>
            <div className="detail-foot">// VAULT FILE · {selected.code}</div>
          </div>
        )}
      </Modal>
    </main>
  );
}
