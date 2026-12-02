"use client";

import { useEffect, useRef } from "react";

/**
 * 全局霓虹拖尾：
 *  · 桌面：鼠标移动时沿轨迹散出红蓝霓虹光点
 *  · 手机：没有鼠标，改为在「点击处」爆出一圈霓虹粒子
 * canvas 全屏且 pointer-events:none，只用 passive 监听，
 * 因此不会拦截页面滚动、藏馆长按拖拽或任何点击。
 */

type P = {
  x: number; y: number; vx: number; vy: number;
  life: number; max: number; size: number; color: string;
};

const COLORS = ["#ef4444", "#ff2d95", "#f472b6", "#a78bfa", "#3b82f6", "#22d3ee"];
const MAX = 240;

export default function NeonTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const parts: P[] = [];
    let raf = 0;
    let running = false;

    const color = () => COLORS[(Math.random() * COLORS.length) | 0];

    const spawn = (x: number, y: number, n: number, burst: boolean) => {
      for (let i = 0; i < n; i++) {
        const ang = burst ? (Math.PI * 2 * i) / n + Math.random() * 0.3 : Math.random() * Math.PI * 2;
        const sp = burst ? 1.4 + Math.random() * 3.4 : 0.25 + Math.random() * 1.1;
        parts.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - (burst ? 0.4 : 0.15),
          life: 0,
          max: burst ? 34 + Math.random() * 22 : 20 + Math.random() * 18,
          size: burst ? 1.6 + Math.random() * 2.4 : 1 + Math.random() * 1.8,
          color: color(),
        });
      }
      if (parts.length > MAX) parts.splice(0, parts.length - MAX);
      if (!running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = "lighter";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 0.045; // 轻微下坠
        const k = 1 - p.life / p.max;
        const r = p.size * (0.5 + k * 0.8);
        g.beginPath();
        g.arc(p.x, p.y, r, 0, Math.PI * 2);
        g.fillStyle = p.color;
        g.globalAlpha = k * 0.9;
        g.shadowBlur = 10;
        g.shadowColor = p.color;
        g.fill();
      }
      g.globalAlpha = 1;
      g.shadowBlur = 0;
      g.globalCompositeOperation = "source-over";
      if (parts.length) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    // 桌面：鼠标轨迹拖尾
    let lastX = -1;
    let lastY = -1;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = e.clientX;
      const y = e.clientY;
      if (lastX >= 0) {
        const d = Math.hypot(x - lastX, y - lastY);
        const n = Math.min(5, 1 + Math.floor(d / 9));
        for (let i = 1; i <= n; i++) {
          const t = i / (n + 1);
          spawn(lastX + (x - lastX) * t, lastY + (y - lastY) * t, 1, false);
        }
      }
      lastX = x;
      lastY = y;
    };

    // 手机 / 触屏：点击处爆发一圈粒子（也覆盖触控笔）
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { spawn(e.clientX, e.clientY, 10, true); return; }
      spawn(e.clientX, e.clientY, 18, true);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      cancelAnimationFrame(raf);
      parts.length = 0;
      running = false;
    };
  }, []);

  return <canvas className="neon-trail" ref={canvasRef} aria-hidden="true" />;
}
