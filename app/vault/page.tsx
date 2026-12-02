"use client";

import {
  useCallback, useEffect, useRef, useState,
  type CSSProperties, type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import Modal from "@/components/Modal";
import CollectibleArt from "@/components/CollectibleArt";
import { collectibles, vaultStyleInfo, type Collectible, type CollectibleShape } from "@/data/vault";

const LS_KEY = "chronicle-vault-order-v1";
const LONG_PRESS_MS = 350;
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
  const pressRef = useRef<{
    id: string; from: number; startX: number; startY: number;
    timer: number | null; active: boolean;
  } | null>(null);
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

  // 长按拖动：全局指针监听，支持鼠标与触屏
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const press = pressRef.current;
      if (!press) return;
      if (!press.active) {
        // 长按未达成前就移动 → 取消候选，按普通浏览处理
        if (Math.abs(e.clientX - press.startX) > 10 || Math.abs(e.clientY - press.startY) > 10) {
          if (press.timer !== null) window.clearTimeout(press.timer);
          pressRef.current = null;
        }
        return;
      }
      e.preventDefault();
      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const slot = el?.closest?.("[data-slot]") as HTMLElement | null;
      const raw = slot?.dataset.slot;
      const hover = raw !== undefined && Number.isFinite(Number(raw)) ? Number(raw) : null;
      const cur = dragRef.current;
      if (cur) setDragBoth({ ...cur, x: e.clientX, y: e.clientY, hover });
    };

    const onUp = () => {
      const press = pressRef.current;
      if (press && press.timer !== null) window.clearTimeout(press.timer);
      const cur = dragRef.current;
      if (press?.active && cur) {
        // 长按拖拽结束：吞掉随后的 click，避免误开详情
        suppressClick.current = true;
        window.setTimeout(() => { suppressClick.current = false; }, 350);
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
    };

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [setDragBoth]);

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: string, index: number) => {
    if (e.button !== 0) return;
    const press = {
      id, from: index, startX: e.clientX, startY: e.clientY,
      timer: null as number | null, active: false,
    };
    pressRef.current = press;
    press.timer = window.setTimeout(() => {
      if (pressRef.current !== press) return;
      press.active = true;
      setDragBoth({ id, from: index, x: press.startX, y: press.startY, hover: index });
    }, LONG_PRESS_MS);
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
            : "◈ 长按藏品约 0.35 秒后拖动，可交换陈列位置（自动保存在本机）"}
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
