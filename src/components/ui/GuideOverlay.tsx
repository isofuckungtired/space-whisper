"use client";

import { useEffect } from "react";
import { Compass, Keyboard, MessageCircle, Sparkles, X } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";

const STEPS = [
  { icon: Keyboard, title: "移動探索", desc: "WASD / 方向鍵移動，Shift 衝刺。手機可用左下搖桿。" },
  { icon: Compass, title: "靠近互動", desc: "靠近 NPC、地標、彩蛋或傳送門，按 E 或點提示即可互動。" },
  { icon: MessageCircle, title: "找系所方向", desc: "打開 AI 學長姐聊興趣，或去系所圖鑑收藏喜歡的科系。" },
  { icon: Sparkles, title: "收集成就", desc: "完成試煉拿徽章、收集印章與彩蛋，最後可下載分享你的島民名片。" },
];

export default function GuideOverlay() {
  const hasEntered = useGameStore((s) => s.hasEntered);
  const guideOpen = useGameStore((s) => s.guideOpen);
  const markGuideSeen = useGameStore((s) => s.markGuideSeen);
  const closeGuide = useGameStore((s) => s.closeGuide);
  const openAdvisor = useGameStore((s) => s.openAdvisor);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeGuide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guideOpen, closeGuide]);

  // Never show guide UI automatically on entry. The island stays visible;
  // players open the guide themselves from the compass button in the top bar.
  if (!hasEntered || !guideOpen) return null;

  return (
    <div className="guide-overlay" role="dialog" aria-label="新手引導">
      <div className="guide-card glass">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="eyebrow"><Sparkles size={11} /> 新手引導</div>
            <h3 className="mt-2 text-[20px] font-black tracking-tight text-[#173b34]">歡迎來到南大島！</h3>
            <p className="mt-1 text-[12px] opacity-55">30 秒上手，開始你的校園冒險。</p>
          </div>
          <button type="button" className="close-button" onClick={closeGuide} aria-label="關閉引導">
            <X size={16} />
          </button>
        </div>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {STEPS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="guide-step">
              <span className="guide-step-icon"><Icon size={15} /></span>
              <div>
                <div className="text-[13px] font-extrabold text-[#173b34]">{title}</div>
                <div className="mt-0.5 text-[11px] leading-relaxed opacity-55">{desc}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-primary !min-h-10 !px-4 text-[12px]" onClick={markGuideSeen}>
            開始探索
          </button>
          <button
            type="button"
            className="btn-secondary !min-h-10 !px-4 text-[12px]"
            onClick={() => { markGuideSeen(); openAdvisor("chat"); }}
          >
            <MessageCircle size={13} />
            先問 AI 學長姐
          </button>
        </div>
      </div>
    </div>
  );
}
