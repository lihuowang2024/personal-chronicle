"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * 页面切换时的「数据加载中」终端字幕。
 *
 * 两种导航方式分别处理：
 *  · 客户端路由（Next Link / router.push）：pathname 变化时由本组件显示字幕；
 *    同时在点击时写入会话标记并在这里清除，避免残留。
 *  · 整页导航（目录里的原生 <a>）：文档会重新加载、React 水合在慢网络下可能要十几秒，
 *    所以由 layout.tsx 里的同步内联脚本读取会话标记、立即点亮静态字幕层（不依赖 JS chunk）。
 *
 * 同页 hash 锚点、外链、新标签页、下载均不触发。
 * 字幕层 pointer-events:none，绝不拦截点击或触摸。
 */

const NAV_KEY = "chronicle_nav_loading";

export default function PageTransition() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [seq, setSeq] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);
  const lastPath = useRef(pathname);

  const show = useCallback(() => {
    setSeq((s) => s + 1);
    setVisible(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(false), 1050);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // 客户端路由：pathname 变化时显示（首次挂载不显示），并清掉整页导航标记
  useEffect(() => {
    if (first.current) {
      first.current = false;
      lastPath.current = pathname;
      return;
    }
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      try { sessionStorage.removeItem(NAV_KEY); } catch { /* ignore */ }
      show();
    }
  }, [pathname, show]);

  // 点击站内跨页链接：先写标记（整页导航时交给新文档的内联脚本），再立即显示字幕
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download") || a.getAttribute("rel")?.includes("external")) return;
      const href = a.getAttribute("href") || "";
      if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      let url: URL;
      try { url = new URL(href, location.href); } catch { return; }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // 同页锚点
      try { sessionStorage.setItem(NAV_KEY, "1"); } catch { /* 隐私模式忽略 */ }
      show();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [show]);

  if (!visible) return null;

  return (
    <div className="page-loading page-loading-react" aria-hidden="true" key={seq}>
      <div className="page-loading-scan" />
      <div className="page-loading-term">
        <div className="page-loading-head">
          <span className="page-loading-lamp" />
          <b>DATA LINK / 数据加载中</b>
          <span className="page-loading-code">LOADING…</span>
        </div>
        <div className="page-loading-lines">
          <p>&gt; ESTABLISHING LINK · 正在建立数据链路</p>
          <p>&gt; 载入档案数据 / LOADING ARCHIVE</p>
          <p>&gt; 校验霓虹索引 / VERIFYING INDEX</p>
          <p className="page-loading-ok">&gt; READY · 链路就绪</p>
        </div>
        <div className="page-loading-track"><i /></div>
        <div className="page-loading-foot">CHRONICLE SYSTEM · 请勿断开连接</div>
      </div>
    </div>
  );
}
