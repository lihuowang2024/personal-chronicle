"use client";

import { useEffect } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  accent?: string;
  children: React.ReactNode;
  wide?: boolean;
  dismissible?: boolean;
}

export default function Modal({ open, onClose, accent = "#22d3ee", children, wide, dismissible = true }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && dismissible) onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose, dismissible]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={dismissible ? onClose : undefined} role="presentation">
      <div
        className={`modal-box ${wide ? "wide" : ""}`}
        style={{ "--accent": accent } as React.CSSProperties}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-corner top-left" />
        <div className="modal-corner top-right" />
        <div className="modal-corner bottom-left" />
        <div className="modal-corner bottom-right" />
        {dismissible && <button className="modal-close" onClick={onClose} aria-label="关闭">✕</button>}
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
}
