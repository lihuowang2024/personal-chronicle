"use client";

import { useRef } from "react";

interface Props {
  children: React.ReactNode;
  className?: string;
}

/**
 * 页脚文字三击触发器：连续点击 3 次（350ms 内）后广播溶解事件。
 * 外观与普通 span 完全一致，不引入任何可见变化。
 */
export default function DissolveTrigger({ children, className }: Props) {
  const state = useRef({ count: 0, timer: 0 as unknown as ReturnType<typeof setTimeout> });

  const onClick = () => {
    const s = state.current;
    s.count += 1;
    clearTimeout(s.timer);
    s.timer = setTimeout(() => {
      s.count = 0;
    }, 350);
    if (s.count >= 3) {
      s.count = 0;
      window.dispatchEvent(new CustomEvent("chronicle:dissolve-start"));
    }
  };

  return (
    <span className={`${className || ""} dissolve-trigger`} onClick={onClick}>
      {children}
    </span>
  );
}
