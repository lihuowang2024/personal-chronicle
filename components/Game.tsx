"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Modal from "@/components/Modal";
import { gameLevels, gameSymbols, SECRET_CODE, type GameLevel } from "@/data/events";

type Cell = { id: number; type: number } | null;

let uid = 0;
const newCell = (type: number): Cell => ({ id: ++uid, type });

// 生成无初始三连的棋盘
function makeBoard(rows: number, cols: number, types: number): Cell[][] {
  const board: Cell[][] = [];
  for (let r = 0; r < rows; r++) {
    board[r] = [];
    for (let c = 0; c < cols; c++) {
      let t: number;
      let guard = 0;
      do {
        t = Math.floor(Math.random() * types);
        guard++;
      } while (
        guard < 30 &&
        ((c >= 2 && board[r][c - 1]?.type === t && board[r][c - 2]?.type === t) ||
         (r >= 2 && board[r - 1][c]?.type === t && board[r - 2][c]?.type === t))
      );
      board[r][c] = newCell(t);
    }
  }
  return board;
}

// 检测所有三连，返回需要消除的坐标集合
function findMatches(board: Cell[][]): Set<string> {
  const rows = board.length, cols = board[0].length;
  const marks = new Set<string>();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cur = board[r][c];
      if (!cur) continue;
      // 横向
      if (c + 2 < cols && board[r][c + 1]?.type === cur.type && board[r][c + 2]?.type === cur.type) {
        marks.add(`${r}-${c}`); marks.add(`${r}-${c + 1}`); marks.add(`${r}-${c + 2}`);
      }
      // 纵向
      if (r + 2 < rows && board[r + 1][c]?.type === cur.type && board[r + 2][c]?.type === cur.type) {
        marks.add(`${r}-${c}`); marks.add(`${r + 1}-${c}`); marks.add(`${r + 2}-${c}`);
      }
    }
  }
  return marks;
}

// 交换两个格子
function swap(board: Cell[][], a: [number, number], b: [number, number]): Cell[][] {
  const copy = board.map((row) => [...row]);
  [copy[a[0]][a[1]], copy[b[0]][b[1]]] = [copy[b[0]][b[1]], copy[a[0]][a[1]]];
  return copy;
}

// 消除并下落补充，返回新棋盘
function collapse(board: Cell[][], marks: Set<string>, types: number): Cell[][] {
  const rows = board.length, cols = board[0].length;
  const copy = board.map((row) => [...row]);
  // 清除
  marks.forEach((m) => {
    const [r, c] = m.split("-").map(Number);
    copy[r][c] = null;
  });
  // 每列下落
  for (let c = 0; c < cols; c++) {
    const survivors: Cell[] = [];
    for (let r = rows - 1; r >= 0; r--) {
      if (copy[r][c]) survivors.push(copy[r][c] as Cell);
    }
    for (let r = rows - 1; r >= 0; r--) {
      copy[r][c] = survivors[rows - 1 - r] || newCell(Math.floor(Math.random() * types));
    }
  }
  return copy;
}

export default function Game() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [board, setBoard] = useState<Cell[][]>([]);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(0);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<"idle" | "playing" | "won" | "lost">("idle");
  const [unlockedLevels, setUnlockedLevels] = useState(1);
  const [clearing, setClearing] = useState<Set<string>>(new Set());
  const [winModal, setWinModal] = useState(false);
  const [allDoneModal, setAllDoneModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const level: GameLevel = gameLevels[levelIdx];

  const initLevel = useCallback((idx: number) => {
    const lv = gameLevels[idx];
    setBoard(makeBoard(lv.rows, lv.cols, lv.types));
    setScore(0);
    setTime(lv.time);
    setSelected(null);
    setBusy(false);
    setStatus("playing");
    setStarted(true);
  }, []);

  // 倒计时
  useEffect(() => {
    if (status !== "playing") return;
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setStatus("lost");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [status, levelIdx]);

  // 检查胜负
  useEffect(() => {
    if (status !== "playing") return;
    if (score >= level.target) {
      if (timerRef.current) clearInterval(timerRef.current);
      setStatus("won");
      const next = Math.max(unlockedLevels, levelIdx + 2);
      setUnlockedLevels(Math.min(next, gameLevels.length));
      if (levelIdx === gameLevels.length - 1) {
        setAllDoneModal(true);
        sessionStorage.setItem("chronicle_game_passed", "true");
      } else {
        setWinModal(true);
      }
    }
  }, [score, level, status, levelIdx, unlockedLevels]);

  const handleCell = (r: number, c: number) => {
    if (busy || status !== "playing") return;
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    // 取消选择
    if (sr === r && sc === c) { setSelected(null); return; }
    // 只能交换相邻
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) { setSelected([r, c]); return; }

    setBusy(true);
    let next = swap(board, [sr, sc], [r, c]);
    let marks = findMatches(next);

    if (marks.size === 0) {
      // 无效交换，换回
      setSelected(null);
      setBusy(false);
      return;
    }

    // 连锁消除
    let totalCleared = 0;
    const resolveChain = () => {
      const found = findMatches(next);
      if (found.size === 0) {
        setBoard(next);
        setSelected(null);
        setBusy(false);
        return;
      }
      setClearing(found);
      totalCleared += found.size;
      setScore((s) => s + found.size * 20);
      next = collapse(next, found, level.types);
      setBoard(next);
      setTimeout(() => {
        setClearing(new Set());
        resolveChain();
      }, 220);
    };
    resolveChain();
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(SECRET_CODE);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = SECRET_CODE;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="section container" id="game">
      <div className="section-head">
        <span className="section-index">05 /</span>
        <h2 className="section-title">霓虹<span>消消乐</span></h2>
        <span className="section-sub">五关通关，解锁最高权限密钥 · 点击相邻两格交换</span>
      </div>
      <div className="section-line" />

      <div className="game-shell">
        {/* 关卡选择 */}
        <div className="level-tabs">
          {gameLevels.map((lv, i) => (
            <button
              key={lv.level}
              className={`level-tab ${i === levelIdx ? "active" : ""} ${i < unlockedLevels - 1 ? "cleared" : ""} ${i >= unlockedLevels ? "locked" : ""}`}
              disabled={i >= unlockedLevels}
              onClick={() => { setLevelIdx(i); initLevel(i); }}
            >
              <span className="level-num">{i < unlockedLevels - 1 ? "✓" : i >= unlockedLevels ? "🔒" : `0${lv.level}`}</span>
              <span className="level-name">{lv.name}</span>
            </button>
          ))}
        </div>

        {/* 状态栏 */}
        <div className="game-hud">
          <div className="hud-item"><span className="hud-label">关卡</span><span className="hud-val">{level.level} / {gameLevels.length}</span></div>
          <div className="hud-item"><span className="hud-label">目标</span><span className="hud-val">{level.target}</span></div>
          <div className="hud-item"><span className="hud-label">得分</span><span className="hud-val score">{score}</span></div>
          <div className="hud-item"><span className="hud-label">时间</span><span className={`hud-val ${time <= 10 ? "urgent" : ""}`}>{time}s</span></div>
        </div>
        <div className="score-track"><div className="score-fill" style={{ width: `${Math.min((score / level.target) * 100, 100)}%` }} /></div>

        {/* 棋盘 */}
        {!started ? (
          <div className="game-intro">
            <div className="game-intro-icon">🎮</div>
            <h3>霓虹消消乐 · {gameLevels.length} 关</h3>
            <p>点击两个相邻方块交换位置，三个相同图案连成一线即可消除。<br />全部通关可获得最高权限密钥，解锁隐藏成就。</p>
            <button className="game-start-btn" onClick={() => initLevel(levelIdx)}>启动关卡 0{level.level} →</button>
          </div>
        ) : (
          <div className="game-board-wrap">
            <div
              className="game-board"
              style={{ gridTemplateColumns: `repeat(${level.cols}, 1fr)` }}
            >
              {board.map((row, r) =>
                row.map((cell, c) => (
                  <button
                    key={cell?.id ?? `${r}-${c}`}
                    className={`game-cell sym-${cell ? cell.type % 3 : 0} ${selected?.[0] === r && selected?.[1] === c ? "selected" : ""} ${clearing.has(`${r}-${c}`) ? "clearing" : ""}`}
                    onClick={() => handleCell(r, c)}
                    disabled={status !== "playing"}
                  >
                    {cell ? gameSymbols[cell.type] : ""}
                  </button>
                ))
              )}
            </div>
            {status === "won" && !winModal && !allDoneModal && (
              <div className="game-overlay">
                <div className="game-overlay-box">
                  <div className="overlay-icon">✓</div>
                  <h3>关卡通过</h3>
                  <p>得分 {score} / 目标 {level.target}</p>
                </div>
              </div>
            )}
            {status === "lost" && (
              <div className="game-overlay">
                <div className="game-overlay-box lost">
                  <div className="overlay-icon">⏱</div>
                  <h3>时间到</h3>
                  <p>得分 {score} / 目标 {level.target}</p>
                  <button className="game-start-btn" onClick={() => initLevel(levelIdx)}>重新挑战 ↻</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 普通通关弹窗（不可关闭，必须点下一关） */}
      <Modal open={winModal} onClose={() => {}} accent="#22d3ee" dismissible={false}>
        <div className="detail-hero">
          <div className="detail-icon" style={{ borderColor: "#22d3ee", boxShadow: "0 0 26px #22d3ee66" }}>🎮</div>
          <div className="detail-role">LEVEL CLEAR · 关卡通过</div>
          <h2 className="detail-title">关卡 0{levelIdx + 1} 完成</h2>
          <p className="detail-tagline">继续保持，距离最高权限又近了一步。</p>
          <button
            className="game-start-btn"
            style={{ width: "100%", marginTop: 24 }}
            onClick={() => { const n = levelIdx + 1; setLevelIdx(n); setWinModal(false); initLevel(n); }}
          >
            下一关 0{levelIdx + 2} →
          </button>
        </div>
      </Modal>

      {/* 全部通关：密码弹窗 */}
      <Modal open={allDoneModal} onClose={() => setAllDoneModal(false)} accent="#ef4444" wide>
        <div className="detail-hero">
          <div className="detail-icon" style={{ borderColor: "#ef4444", boxShadow: "0 0 26px #ef444466" }}>🏆</div>
          <div className="detail-role" style={{ color: "#ef4444" }}>ALL CLEAR · 最高权限</div>
          <h2 className="detail-title">五关全部通关</h2>
          <p className="detail-tagline">恭喜。你已获得隐藏成就访问密钥。</p>
          <div className="secret-code-box">
            <span className="secret-code-label">ACCESS KEY</span>
            <div className="secret-code-value">{SECRET_CODE}</div>
            <button className="copy-code-btn" onClick={copyCode}>
              {copied ? "✓ 已复制" : "📋 复制密钥"}
            </button>
          </div>
          <button
            className="game-start-btn"
            style={{ width: "100%", marginTop: 16 }}
            onClick={() => {
              setAllDoneModal(false);
              document.getElementById("achievements")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            前往解锁隐藏成就 →
          </button>
          <div className="detail-foot">// 前往成就墙 · 隐藏分区输入密钥</div>
        </div>
      </Modal>
    </section>
  );
}
