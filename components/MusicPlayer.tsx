"use client";

import { useRef, useState } from "react";

const AUDIO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/audio/forever.mp3`;

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div className="music-player">
      <button
        className={`music-btn ${playing ? "playing" : ""}`}
        onClick={toggle}
        aria-label={playing ? "暂停音乐" : "播放音乐"}
        title={playing ? "暂停 Forever" : "播放 Forever"}
      >
        <span className="music-disc">
          <span className="music-disc-label">♪</span>
        </span>
        <span className={`music-wave ${playing ? "on" : ""}`}>
          <i /><i /><i /><i />
        </span>
      </button>
      <div className={`music-tip ${playing ? "show" : ""}`}>
        <span className="music-tip-title">Forever</span>
        <span className="music-tip-artist">The Little Dippers</span>
        <span className="music-tip-status">{playing ? "▶ 播放中" : ready ? "⏸ 已暂停" : "♪ 点击播放"}</span>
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
