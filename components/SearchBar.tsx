"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { buildSearchIndex, searchSite, type SearchItem } from "@/data/searchIndex";

const LS_HISTORY = "chronicle_search_history_v1";
const MAX_HISTORY = 5;

interface HistoryItem {
  q: string;
  count: number;
  ts: number;
}

function fmtTime(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="search-hl">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function SearchBar() {
  const index = useMemo(() => buildSearchIndex(), []);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // 历史记录只在客户端挂载后读取，避免服务端 / 客户端首屏不一致
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_HISTORY);
      if (!raw) return;
      const v: unknown = JSON.parse(raw);
      if (!Array.isArray(v)) return;
      const valid = v
        .filter((x): x is HistoryItem =>
          !!x && typeof x === "object" && typeof (x as HistoryItem).q === "string")
        .map((x) => ({ q: x.q, count: Number(x.count) || 0, ts: Number(x.ts) || 0 }))
        .slice(0, MAX_HISTORY);
      setHistory(valid);
    } catch { /* 本地数据损坏时忽略 */ }
  }, []);

  const results = useMemo(() => searchSite(index, query), [index, query]);
  const trimmed = query.trim();

  // 提交一次搜索：写入最近五次历史（同关键词去重并提到最前）
  const commit = (q: string) => {
    const t = q.trim();
    if (!t) return;
    const count = searchSite(index, t).length;
    setHistory((prev) => {
      const next = [{ q: t, count, ts: Date.now() }, ...prev.filter((h) => h.q !== t)].slice(0, MAX_HISTORY);
      try { localStorage.setItem(LS_HISTORY, JSON.stringify(next)); } catch { /* 忽略配额错误 */ }
      return next;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    try { localStorage.removeItem(LS_HISTORY); } catch { /* 忽略 */ }
  };

  const runHistory = (q: string) => {
    setQuery(q);
    commit(q);
    inputRef.current?.focus();
  };

  return (
    <section className="section container search-section" id="search">
      <div className="section-head">
        <span className="section-index">／／ SEARCH</span>
        <h2 className="section-title">站内<span>检索</span></h2>
        <span className="section-sub">SITE SEARCH · 输入关键词，找到站内全部公开内容</span>
      </div>
      <div className="section-line" />

      <div className="search-console">
        <div className="search-corner top-left" />
        <div className="search-corner top-right" />
        <div className="search-corner bottom-left" />
        <div className="search-corner bottom-right" />

        <div className="search-console-head">
          <span className="search-console-code">// QUERY TERMINAL · 检索终端</span>
          <span className="search-console-status"><i className="search-led" /> INDEX ONLINE · {index.length} ENTRIES</span>
        </div>

        <div className="search-bar">
          <span className="search-prompt" aria-hidden="true">&gt;_</span>
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commit(query); }
              if (e.key === "Escape") setQuery("");
            }}
            placeholder="输入关键词，例如：至不渝 / 藏馆 / 成就 / 更新日志…"
            aria-label="站内搜索关键词"
            autoComplete="off"
          />
          {query && (
            <button
              type="button" className="search-clear"
              onClick={() => { setQuery(""); inputRef.current?.focus(); }}
              aria-label="清空输入"
            >✕</button>
          )}
          <button type="button" className="search-submit" onClick={() => commit(query)}>
            检索 <span aria-hidden="true">↵</span>
          </button>
        </div>
        <div className="search-scan" aria-hidden="true" />

        {/* 搜索结果 + 最近五次历史对话框 */}
        <div className="search-panel" role="region" aria-label="搜索结果与历史记录">
          <div className="search-panel-head">
            <span>{trimmed ? "// QUERY RESULT · 检索结果" : "// STANDBY · 等待输入"}</span>
            <span className="search-panel-count" aria-live="polite">
              {trimmed ? `命中 ${results.length} 条` : "READY"}
            </span>
          </div>

          {trimmed ? (
            results.length ? (
              <ul className="search-results" role="list">
                {results.map((it: SearchItem, i) => (
                  <li key={it.id}>
                    <a href={it.href} className="search-result">
                      <span className="search-result-no">{String(i + 1).padStart(2, "0")}</span>
                      <span className="search-result-main">
                        <span className="search-result-top">
                          <b><Highlight text={it.title} query={trimmed} /></b>
                          <em className="search-group" style={{ "--g": it.color } as CSSProperties}>{it.group}</em>
                          {it.badge && <small className="search-badge">{it.badge}</small>}
                        </span>
                        <span className="search-result-sum"><Highlight text={it.summary} query={trimmed} /></span>
                      </span>
                      <span className="search-result-arrow" aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="search-empty">
                <span className="search-empty-icon">⌁</span>
                未检索到与「{trimmed}」匹配的内容<br />
                <small>换个关键词，或用空格分隔多个词缩小范围；隐藏内容不在检索范围内</small>
              </div>
            )
          ) : (
            <div className="search-standby">
              <span className="search-standby-dot" />
              输入关键词即可实时检索身份、人格、成就、藏品、更新日志与各个板块；结果可点击直达对应页面
            </div>
          )}

          <div className="search-history">
            <div className="search-history-head">
              <span>// RECENT 5 · 最近五次搜索</span>
              {history.length > 0 && (
                <button type="button" className="search-history-clear" onClick={clearHistory} aria-label="清空搜索历史">清空 ✕</button>
              )}
            </div>
            {history.length ? (
              <ul className="search-history-list" role="list">
                {history.map((h, i) => (
                  <li key={h.q}>
                    <button type="button" className="search-hist-item" onClick={() => runHistory(h.q)}>
                      <span className="search-hist-no">0{i + 1}</span>
                      <span className="search-hist-q">{h.q}</span>
                      <span className="search-hist-meta">{h.count} 条 · {fmtTime(h.ts)}</span>
                      <span className="search-hist-go" aria-hidden="true">↗</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="search-history-empty">暂无搜索记录 · 回车或点击「检索」后会保存在这里</div>
            )}
          </div>
        </div>

        <div className="search-foot">
          <span>◈ 需要密钥解锁的隐藏内容不纳入检索范围</span>
          <span>LOCAL HISTORY · 仅保存在本机</span>
        </div>
      </div>
    </section>
  );
}
