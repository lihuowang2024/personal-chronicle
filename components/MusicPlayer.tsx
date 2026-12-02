"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const AUDIO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/audio/forever.mp3`;
// 「版本日记」= 更新日志页面（站内唯一的版本演进记录页）。
// 路径可能带 basePath，也可能带尾斜杠，用后缀匹配兼容各种情况。
const LOG_PAGE = /(^|\/)changelog\/?$/;

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const autoStarted = useRef(false); // 当前播放是否由更新日志页自动启动
  const userPaused = useRef(false);  // 用户是否手动暂停过（本页会话内）

  const pathname = usePathname();
  const isLogPage = LOG_PAGE.test(pathname || "");

  const start = (auto = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        if (auto) autoStarted.current = true;
      })
      .catch(() => {
        /* 浏览器自动播放策略可能拦截，交由首次交互兜底 */
      });
  };

  // 点击唱片：唯一的手动播放 / 暂停开关
  const onDiscClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    autoStarted.current = false; // 手动接管，不再算自动播放
    if (playing) {
      audio.pause();
      userPaused.current = true;
      setShowTip(true);
    } else {
      userPaused.current = false;
      setShowTip(false);
      start();
    }
  };

  // 自动播放：仅更新日志页。其他页面一律不自动播放，也不再响应"点页面别处继续播放"。
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isLogPage) {
      // 离开更新日志页：自动播放启动的音乐随之停止（用户手动播放的保持续播）
      if (autoStarted.current && !audio.paused) audio.pause();
      autoStarted.current = false;
      userPaused.current = false;
      return;
    }

    // 每次进入更新日志页都重新开始自动播放（清掉上一页残留的手动暂停标记）
    userPaused.current = false;

    const tryAuto = () => {
      if (audio.paused && !userPaused.current) start(true);
    };
    // 从站内跳转进来时通常已有用户激活，可直接播放
    tryAuto();

    // 直接打开页面（无用户激活）时被浏览器拦截，首次交互后补播
    const onFirst = (e: Event) => {
      if (playerRef.current?.contains(e.target as Node)) return; // 交给唱片点击处理
      tryAuto();
      remove();
    };
    const remove = () => {
      document.removeEventListener("pointerdown", onFirst);
      document.removeEventListener("keydown", onFirst);
    };
    document.addEventListener("pointerdown", onFirst);
    document.addEventListener("keydown", onFirst);
    return remove;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogPage]);

  return (
    <div className="music-player" ref={playerRef}>
      <button
        className={`music-btn ${playing ? "playing" : ""}`}
        onClick={onDiscClick}
        aria-label={playing ? "暂停音乐" : "播放音乐"}
        title={playing ? "点击唱片暂停" : "点击唱片播放"}
      >
        <span className="music-disc">
          <span className="music-disc-label">♪</span>
        </span>
        <span className={`music-wave ${playing ? "on" : ""}`}>
          <i /><i /><i /><i />
        </span>
      </button>
      <div className={`music-tip ${showTip ? "show" : ""}`}>
        <span className="music-tip-title">Forever</span>
        <span className="music-tip-artist">The Little Dippers</span>
        <span className="music-tip-status">{playing ? "▶ 播放中" : "⏸ 已暂停 · 点击唱片继续"}</span>
      </div>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ display: "none" }}
      />
    </div>
  );
}
