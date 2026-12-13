"use client";

import { useState } from "react";
import { ArrowRight, Compass, GraduationCap, Map, Sparkles, Wifi } from "lucide-react";
import type { IdentityTag } from "@/lib/types";
import { useGameStore } from "@/store/useGameStore";
import { AvatarPreview } from "./AvatarPreview";

const TAGS: IdentityTag[] = [
  "準大一新生",
  "高中生探險家",
  "南大在校生",
  "學長姐",
  "家長旅人",
];

const FEATURES = [
  { icon: Map, text: "6 大島嶼分區" },
  { icon: GraduationCap, text: "21 系 + 1 學程" },
  { icon: Sparkles, text: "AI 學長姐" },
  { icon: Wifi, text: "即時同樂" },
];

export default function IntroScreen() {
  const profile = useGameStore((state) => state.profile);
  const updateProfile = useGameStore((state) => state.updateProfile);
  const enterIsland = useGameStore((state) => state.enterIsland);
  const [name, setName] = useState(profile.name);

  const start = () => {
    updateProfile({ name: name.trim() || "南大島的新朋友" });
    enterIsland();
  };

  return (
    <div className="intro-screen">
      <div className="intro-inner">
        <section className="intro-copy">
          <span className="intro-badge">
            <span className="status-dot" />
            NUTN ISLAND · OPEN CAMPUS 2026
          </span>

          <h1 className="intro-title font-display">
            南大島
            <span className="mt-3 block font-sans text-[clamp(20px,2.6vw,34px)] font-black tracking-[-0.04em] text-[#FFF8EA]/85">
              把升學探索，變成一場島嶼冒險。
            </span>
          </h1>
          <div className="intro-en">NUTN ISLAND</div>

          <p className="intro-desc">
            免下載的 2.5D RPG 虛擬校園。走進紅樓、潛入實驗室、在濕地遇見黑面琵鷺，
            與南大的學長姐和同屆新生一起，找到最適合你的那座系館。
          </p>

          <div className="intro-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <span key={text} className="intro-feature">
                <Icon size={12} />
                {text}
              </span>
            ))}
          </div>

          <div className="intro-ticker">
            <Compass size={12} />
            <span>國立臺南大學 · 府城校區／榮譽校區／七股生態</span>
            <span className="hidden h-px w-10 bg-[#fff8ea]/25 sm:block" />
            <span className="hidden sm:inline">WEBGL · MOBILE READY</span>
          </div>
        </section>

        <aside className="passport-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-[11px] font-bold tracking-[0.16em] opacity-40">
                ISLAND PASSPORT
              </div>
              <div className="mt-1 text-[19px] font-black leading-none">島民通行證</div>
            </div>
            <span className="rounded-full bg-[#173b34] px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.12em] text-[#fff8ea]">
              DEMO ACCESS
            </span>
          </div>

          <div className="my-5 flex items-center gap-4">
            <AvatarPreview profile={{ ...profile, name }} size="large" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="island-name"
                className="font-display text-[11px] font-bold tracking-[0.1em] opacity-40"
              >
                YOUR ISLAND NAME
              </label>
              <input
                id="island-name"
                className="passport-input mt-1"
                value={name}
                maxLength={14}
                onChange={(event) => setName(event.target.value)}
                placeholder="取一個島民名字"
                autoComplete="off"
              />
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium opacity-45">
                <span className="h-1.5 w-1.5 rounded-full bg-[#4FA477]" />
                訪客模式 · 進度儲存在你的裝置
              </div>
            </div>
          </div>

          <div>
            <div className="font-display text-[11px] font-bold tracking-[0.1em] opacity-40">
              CHOOSE YOUR TAG
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`tag-select ${profile.tag === tag ? "selected" : ""}`}
                  onClick={() => updateProfile({ tag })}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-dashed border-[#173b34]/12 pt-4 text-[12px]">
            <div className="passport-row !border-0 !py-0">
              <span className="passport-label">今日島況</span>
              <span className="flex items-center gap-1.5 font-bold">
                <span className="status-dot" />
                晴時多雲 · 適合探索
              </span>
            </div>
            <div className="passport-row !border-0 !py-0">
              <span className="passport-label">推薦起點</span>
              <span className="font-bold">紅樓中央廣場 · 教育學院</span>
            </div>
          </div>

          <button
            type="button"
            onClick={start}
            className="btn-primary mt-5 w-full !min-h-[50px] !rounded-2xl !bg-[#173b34] !text-[13px]"
          >
            開始島嶼冒險
            <ArrowRight size={16} />
          </button>
          <p className="mt-2.5 text-center text-[11px] leading-relaxed opacity-40">
            使用 WASD／方向鍵移動，靠近系館按 E 互動
          </p>
        </aside>
      </div>
    </div>
  );
}
