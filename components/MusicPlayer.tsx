"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const AUDIO_SRC = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/audio/forever.mp3`;
// 「版本日记」= 更新日志页面（站内唯一的版本演进记录页）。
// 路径可能带 basePath，也可能带尾斜杠，用后缀匹配兼容各种情况。
const LOG_PAGE = /(^|\/)changelog\/?$/;

const BARS = 16; // 频谱柱数量

export default function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Web Audio 音频图：仅在用户点击唱片（手势）后建立，避免接管自动播放导致静音
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number>(0);
  const levelsRef = useRef<number[]>(new Array(BARS).fill(0));
  const peaksRef = useRef<number[]>(new Array(BARS).fill(0));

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

  /**
   * 建立音频分析图：把 <audio> 接入 AnalyserNode 再连回扬声器。
   * 只能在用户手势里调用：浏览器要求 AudioContext 由交互恢复；
   * 若在自动播放场景提前接管，AudioContext 处于 suspended 会让声音变哑。
   */
  const ensureAudioGraph = () => {
    if (analyserRef.current) {
      audioCtxRef.current?.resume().catch(() => {});
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      sourceRef.current = source;
      analyserRef.current = analyser;
      dataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      ctx.resume().catch(() => {});
    } catch {
      // 不支持 Web Audio 或已建立过：降级为待机频谱，不影响正常播放
    }
  };

  // 点击唱片：唯一的手动播放 / 暂停开关
  const onDiscClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    ensureAudioGraph(); // 用户手势内恢复 / 建立音频图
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

  // 频谱绘制：播放中读真实频域数据，暂停/未接管时缓慢回落到待机微光
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const W = 72;
    const H = 28;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bw = 3;
    const gap = 1.5;

    const tick = () => {
      const analyser = analyserRef.current;
      const data = dataRef.current;
      if (playing && analyser && data) analyser.getByteFrequencyData(data);

      const levels = levelsRef.current;
      const peaks = peaksRef.current;
      const now = performance.now();
      const live = !!(playing && analyser && data);
      const bins = data ? data.length : 64;

      for (let i = 0; i < BARS; i++) {
        let target: number;
        if (live && data) {
          // 低频区按幂律采样，让频谱起伏更贴合听感
          const idx = Math.min(
            bins - 1,
            Math.floor(Math.pow(i / BARS, 1.35) * bins * 0.62) + 1
          );
          let sum = 0;
          for (let k = 0; k < 2; k++) sum += data[Math.min(bins - 1, idx + k)] || 0;
          target = Math.min(1, (sum / 2 / 255) * 1.65);
        } else {
          target = 0.045 + 0.025 * Math.sin(now / 620 + i * 0.55);
        }
        // 上升快、回落慢，形成自然跳动
        levels[i] += (target - levels[i]) * (target > levels[i] ? 0.55 : 0.14);
        peaks[i] = Math.max(peaks[i] - 0.011, levels[i]);
      }

      g.clearRect(0, 0, W, H);
      for (let i = 0; i < BARS; i++) {
        const x = i * (bw + gap) + 1;
        const h = Math.max(2, levels[i] * (H - 5));
        const hue = 352 - (i / (BARS - 1)) * 168; // 红 → 紫 → 蓝 → 青
        const y = H - 2 - h;

        const grad = g.createLinearGradient(0, H, 0, y);
        grad.addColorStop(0, `hsla(${hue}, 95%, 42%, 0.95)`);
        grad.addColorStop(1, `hsla(${hue}, 100%, 72%, 1)`);
        g.fillStyle = grad;
        g.shadowBlur = live ? 7 : 3;
        g.shadowColor = `hsla(${hue}, 100%, 60%, ${live ? 0.9 : 0.45})`;
        g.fillRect(x, y, bw, h);
        g.shadowBlur = 0;

        // 峰值保持点
        const py = H - 2 - Math.max(2, peaks[i] * (H - 5));
        g.fillStyle = `hsla(${hue}, 100%, 88%, ${live ? 0.95 : 0.5})`;
        g.fillRect(x, Math.max(0, py - 1.5), bw, 1.5);
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]);

  return (
    <div className="music-player" ref={playerRef}>
      <canvas
        className="music-spectrum"
        ref={canvasRef}
        aria-hidden="true"
        title="音频频谱"
      />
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
