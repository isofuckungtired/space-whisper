"use client";

import { Check, MapPin, Stamp, X } from "lucide-react";
import { LANDMARK_BY_ID, ZONE_BY_ID } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

export default function LandmarkModal() {
  const activePanel = useGameStore((state) => state.activePanel);
  const activeLandmarkId = useGameStore((state) => state.activeLandmarkId);
  const stamps = useGameStore((state) => state.stamps);
  const closePanel = useGameStore((state) => state.closePanel);
  const collectStamp = useGameStore((state) => state.collectStamp);

  const landmark = activeLandmarkId ? LANDMARK_BY_ID[activeLandmarkId] : null;
  if (activePanel !== "landmark" || !landmark) return null;

  const zone = ZONE_BY_ID[landmark.zone];
  const collected = stamps.includes(landmark.id);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell narrow" role="dialog" aria-modal="true" aria-labelledby="landmark-title">
        <div
          className="relative min-h-[220px] overflow-hidden p-6 text-white"
          style={{
            background: `linear-gradient(135deg, ${landmark.color}, color-mix(in srgb, ${landmark.color}, #111 36%))`,
          }}
        >
          <div
            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 select-none text-[148px] leading-none opacity-15"
            aria-hidden="true"
          >
            {landmark.icon}
          </div>
          <div className="relative z-10 flex h-full flex-col justify-between gap-8">
            <div className="flex items-center gap-2 font-display text-[11px] font-bold tracking-[0.16em] text-white/60">
              <MapPin size={11} />
              REAL-WORLD LANDMARK · {zone.realWorld}
            </div>
            <div>
              <div className="text-[12px] font-semibold text-white/60">{landmark.english}</div>
              <h2 id="landmark-title" className="mt-1 text-[32px] font-black leading-none tracking-tight">
                {landmark.name}
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
                  {zone.name}
                </span>
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold">
                  Zone {landmark.zone.replace("zone", "")}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="close-button absolute right-4 top-4 z-20 !border-white/20 !bg-white/15 !text-white hover:!bg-white/25"
            onClick={closePanel}
            aria-label="關閉"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] opacity-35">
            <span className="h-px w-6 bg-current" />
            實景對照導覽
          </div>
          <p className="mt-2 text-[13px] leading-[1.9] opacity-70">{landmark.description}</p>

          <div className="mt-4 rounded-2xl border border-[#D5A23C]/20 bg-[#FFF8E3] p-4">
            <div className="text-[11px] font-black uppercase tracking-[0.1em] text-[#8B651A]">
              島民冷知識
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#6C521A]/75">{landmark.funFact}</p>
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#173b34] p-4 text-[#fff8ea] sm:flex-row">
            <div className="flex items-center gap-3">
              <span className={`stamp-mark !border-white/20 ${collected ? "!border-[#F4C95D] !text-[#F4C95D]" : "!text-white/30"}`}>
                {collected ? <Check size={19} /> : <Stamp size={18} />}
              </span>
              <div>
                <div className="text-[12px] font-black">
                  {collected ? "數位印章已收集" : "收集這枚校園印章"}
                </div>
                <div className="mt-0.5 text-[11px] text-white/45">
                  {collected
                    ? "已記錄在你的集章護照中"
                    : `再收集 ${Math.max(0, 6 - stamps.length - 1)} 枚，完成南大島旅人護照`}
                </div>
              </div>
            </div>
            <button
              type="button"
              className={`btn-primary !min-h-9 !px-4 text-[12px] ${
                collected ? "!bg-white/15" : "!bg-[#F4C95D] !text-[#173b34]"
              }`}
              onClick={() => {
                collectStamp(landmark.id);
                if (!collected) {
                  window.setTimeout(closePanel, 450);
                }
              }}
            >
              {collected ? <Check size={13} /> : <Stamp size={13} />}
              {collected ? "已收藏" : "蓋下印章"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
