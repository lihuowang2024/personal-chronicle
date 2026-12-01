"use client";

import { useEffect, useRef, useState } from "react";

const AUDIO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/audio/forever.mp3`;

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [showTip, setShowTip] = useState(false);

  // 播放
  const start = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.play().catch(() => {});
  };

  // 点击唱片：播放中→暂停并弹出信息卡；暂停→继续播放并收回信息卡
  const onDiscClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 阻止冒泡，避免立刻被全局"点击继续"捕获
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setShowTip(true);
    } else {
      setShowTip(false);
      start();
    }
  };

  // 暂停状态下点击页面其它任何位置 → 继续播放并收回信息卡
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (playing) return; // 只在暂停时响应
      const target = e.target as Node;
      if (playerRef.current?.contains(target)) return; // 点播放器自身不算
      setShowTip(false);
      start();
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [playing]);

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
        <span className="music-tip-status">{playing ? "▶ 播放中" : "⏸ 已暂停 · 点击页面继续"}</span>
      </div>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
        onCanPlay={() => setReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ display: "none" }}
      />
    </div>
  );
}
