"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  settled: boolean;
};

const BG = "#04050b";
const MAX_PARTICLES = 9000;
const COL_W = 5; // 堆积检测列宽（px）

function neonFor(x: number, w: number): string {
  const r = x / Math.max(1, w);
  const left = ["#ef4444", "#f472b6", "#ff2d95", "#991b1b"];
  const mid = ["#a78bfa", "#7c3aed", "#f472b6"];
  const right = ["#22d3ee", "#3b82f6", "#60a5fa"];
  const pool = r < 0.34 ? left : r < 0.67 ? mid : right;
  return pool[(Math.random() * pool.length) | 0];
}

/** 采集当前页面所有可见文字的采样点 */
function collectTextPoints(w: number, h: number) {
  const pts: { x: number; y: number; color: string }[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();

  while (node) {
    const text = node.textContent || "";
    if (text.trim().length > 0) {
      const el = node.parentElement;
      if (el && !el.closest(".particle-stage, script, style, noscript")) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > h) continue;
          const top = Math.max(0, r.top);
          const bottom = Math.min(h, r.bottom);
          for (let y = top + 1; y < bottom; y += 3) {
            for (let x = r.left + 1; x < r.right; x += 3) {
              if (x < 0 || x > w) continue;
              if (Math.random() < 0.55) {
                pts.push({
                  x: x + (Math.random() - 0.5) * 1.6,
                  y: y + (Math.random() - 0.5) * 1.6,
                  color: neonFor(x, w),
                });
              }
            }
          }
        }
      }
    }
    node = walker.nextNode();
  }

  if (pts.length > MAX_PARTICLES) {
    const step = pts.length / MAX_PARTICLES;
    const trimmed: typeof pts = [];
    for (let i = 0; i < pts.length; i += step) trimmed.push(pts[Math.floor(i)]);
    return trimmed;
  }
  return pts;
}

export default function ParticleStage() {
  const [active, setActive] = useState(false);
  const [showEye, setShowEye] = useState(false);
  const [closing, setClosing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const eyeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reset = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (eyeTimerRef.current) clearTimeout(eyeTimerRef.current);
    document.body.classList.remove("dissolved");
    setClosing(false);
    setShowEye(false);
    setActive(false);
  }, []);

  const start = useCallback(() => {
    if (active) return;
    setActive(true);
    document.body.classList.add("dissolved");
  }, [active]);

  useEffect(() => {
    window.addEventListener("chronicle:dissolve-start", start);
    return () => window.removeEventListener("chronicle:dissolve-start", start);
  }, [start]);

  // 物理循环：粒子受重力下落并在底部按列堆积成沙堆
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.scale(dpr, dpr);

    const raw = collectTextPoints(w, h);
    const particles: Particle[] = raw.map((p) => ({
      x: p.x,
      y: p.y,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -Math.random() * 1.5,
      size: 2 + Math.random() * 1.4,
      color: p.color,
      settled: false,
    }));

    const cols = Math.ceil(w / COL_W) + 1;
    const height = new Float32Array(cols); // 每列已堆积高度（px）

    eyeTimerRef.current = setTimeout(() => setShowEye(true), 520);

    const tick = () => {
      // 背景：不透明深色覆盖整页文字
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);
      // 极淡网格，呼应霓虹氛围
      ctx.strokeStyle = "rgba(80,130,255,0.045)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += 44) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += 44) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      ctx.globalCompositeOperation = "lighter";
      for (const p of particles) {
        if (!p.settled) {
          p.vy += 0.32; // 重力
          p.vx *= 0.992;
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) {
            p.x = 0;
            p.vx *= -0.5;
          } else if (p.x > w) {
            p.x = w;
            p.vx *= -0.5;
          }
          const col = Math.min(cols - 1, Math.max(0, (p.x / COL_W) | 0));
          const surface = h - height[col];
          if (p.y >= surface) {
            p.y = surface;
            p.settled = true;
            p.vx = 0;
            p.vy = 0;
            height[col] += p.size * 0.5;
            // 自然安息角：向相邻列扩散堆积
            const spread = p.size * 1.35;
            if (col > 0) height[col - 1] = Math.max(height[col - 1], height[col] - spread);
            if (col < cols - 1) height[col + 1] = Math.max(height[col + 1], height[col] - spread);
          }
        }
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalCompositeOperation = "source-over";
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  const onEyeDoubleClick = () => {
    if (closing) return;
    setClosing(true);
    setTimeout(reset, 920);
  };

  if (!active) return null;

  return (
    <div className="particle-stage" aria-hidden="true">
      <canvas ref={canvasRef} className="particle-canvas" />
      <div
        className={`dissolve-eye ${showEye ? "show" : ""} ${closing ? "closing" : ""}`}
        onDoubleClick={onEyeDoubleClick}
        role="button"
        tabIndex={0}
        aria-label="关闭监视之眼"
      >
        <div className="d-eye-hud">
          <div className="d-hud-ring r1" />
          <div className="d-hud-ring r2" />
          <div className="d-hud-ring r3" />
          <span className="d-tick t1" />
          <span className="d-tick t2" />
          <span className="d-tick t3" />
          <span className="d-tick t4" />
          <span className="d-bracket b1" />
          <span className="d-bracket b2" />
        </div>
        <div className="d-eye">
          <div className="d-eye-sclera" />
          <div className="d-iris">
            <div className="d-iris-ring" />
            <div className="d-pupil" />
            <div className="d-glint" />
          </div>
          <div className="d-scan" />
          <div className="d-lid" />
        </div>
      </div>
    </div>
  );
}
