"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * 页面切换时的「数据加载中」终端字幕。
 * 三个触发源：
 *  1. 站内跨页链接点击（capture 阶段）——目录里的原生 <a> 整页跳转 / Next Link
 *  2. usePathname 变化（跳过首次）——Next 客户端路由完成
 *  3. 会话标记——整页导航后新文档挂载时补显示一次，
 *     否则字幕只会在旧页面一闪而过、刷新后看不到
 * 同页 hash 锚点、外链、新标签页、下载均不触发。
 * 字幕层 pointer-events:none，绝不拦截点击或触摸。
 */

const NAV_KEY = "chronicle_nav_loading";

export default function PageTransition() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [seq, setSeq] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearNavTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    if (clearNavTimer.current) clearTimeout(clearNavTimer.current);
  }, []);

  // 整页导航后新文档挂载：读到标记则补显示一次字幕
  useEffect(() => {
    try {
      if (sessionStorage.getItem(NAV_KEY) === "1") {
        sessionStorage.removeItem(NAV_KEY);
        show();
      }
    } catch {
      /* 隐私模式忽略 */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 客户端路由：pathname 变化时显示（首次挂载不显示）
  useEffect(() => {
    if (first.current) {
      first.current = false;
      lastPath.current = pathname;
      return;
    }
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      show();
    }
  }, [pathname, show]);

  // 站内链接点击：立即显示（整页导航场景，旧页面卸载前可见）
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
      // 标记：整页导航时本 timer 随文档销毁，标记留给新页面；客户端路由时会被清除
      try {
        sessionStorage.setItem(NAV_KEY, "1");
        if (clearNavTimer.current) clearTimeout(clearNavTimer.current);
        clearNavTimer.current = setTimeout(() => {
          try { sessionStorage.removeItem(NAV_KEY); } catch { /* ignore */ }
        }, 500);
      } catch { /* 隐私模式忽略 */ }
      show();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [show]);

  if (!visible) return null;

  return (
    <div className="page-loading" aria-hidden="true" key={seq}>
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
