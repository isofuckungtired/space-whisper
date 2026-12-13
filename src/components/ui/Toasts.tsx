"use client";

import { Check, Sparkles, X } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";

export default function Toasts() {
  const toasts = useGameStore((state) => state.toasts);
  const dismiss = useGameStore((state) => state.dismissToast);

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.tone ?? "ink"}`}>
          <span
            className={`grid h-7 w-7 flex-none place-items-center rounded-full ${
              toast.tone === "success"
                ? "bg-white/15"
                : toast.tone === "warm"
                  ? "bg-[#173b34]/8"
                  : "bg-white/10"
            }`}
          >
            {toast.tone === "success" ? <Check size={14} /> : <Sparkles size={14} />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-extrabold leading-tight">{toast.title}</div>
            {toast.detail ? (
              <div className="mt-0.5 text-[11px] leading-relaxed opacity-60">{toast.detail}</div>
            ) : null}
          </div>
          <button
            type="button"
            className="ml-1 opacity-40 transition hover:opacity-90"
            onClick={() => dismiss(toast.id)}
            aria-label="關閉通知"
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
