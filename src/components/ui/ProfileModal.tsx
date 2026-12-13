"use client";

import { Check, Copy, Palette, Sparkles, X } from "lucide-react";
import type { AvatarProfile, IdentityTag } from "@/lib/types";
import { LANDMARKS } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";
import { AvatarPreview } from "./AvatarPreview";

const TAGS: IdentityTag[] = [
  "準大一新生",
  "高中生探險家",
  "南大在校生",
  "學長姐",
  "家長旅人",
];

const SKIN_TONES = ["#F8DFC2", "#F3C9A5", "#E2AA83", "#C68661", "#8A5A3D"];
const HAIR_COLORS = ["#2F2722", "#5B3A29", "#9B623A", "#D7A65C", "#D9D2C5", "#B95A58"];
const OUTFITS = ["#2E7D6E", "#F2785C", "#4F8DDF", "#D5A23C", "#9B72DE", "#DF708C"];
const ACCENTS = ["#F4C95D", "#75C7A5", "#F9A88F", "#9ED8FF", "#FFF4D6"];

const HAIR_STYLES: Array<{ id: AvatarProfile["hairStyle"]; label: string }> = [
  { id: "short", label: "清爽短髮" },
  { id: "bob", label: "可愛鮑伯" },
  { id: "bun", label: "丸子頭" },
  { id: "beanie", label: "南大帽 T" },
];

export default function ProfileModal() {
  const activePanel = useGameStore((state) => state.activePanel);
  const profile = useGameStore((state) => state.profile);
  const updateProfile = useGameStore((state) => state.updateProfile);
  const closePanel = useGameStore((state) => state.closePanel);
  const addToast = useGameStore((state) => state.addToast);
  const badges = useGameStore((state) => state.badges);
  const stamps = useGameStore((state) => state.stamps);
  const favorites = useGameStore((state) => state.favorites);
  const visitedZones = useGameStore((state) => state.visitedZones);

  if (activePanel !== "profile") return null;

  const copyCard = async () => {
    const text = [
      `🎒 ${profile.name} 的南大島名片`,
      `#${profile.tag}`,
      `探索分區：${visitedZones.length} / 6`,
      `學院徽章：${badges.length} / 6`,
      `校園印章：${stamps.length} / ${LANDMARKS.length}`,
      `收藏學系：${favorites.length} 個`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      addToast({ title: "名片已複製", detail: "貼到社群和同學分享你的探索成果", tone: "success" });
    } catch {
      addToast({ title: "複製失敗", detail: "請確認瀏覽器是否允許剪貼簿權限" });
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && closePanel()}>
      <div className="modal-shell medium" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className="modal-header">
          <div>
            <div className="eyebrow">
              <Sparkles size={11} />
              Island Identity
            </div>
            <h2 id="profile-title" className="mt-1.5 text-[23px] font-black tracking-tight">
              我的島民名片
            </h2>
            <p className="mt-1 text-[12px] opacity-50">
              紙娃娃外觀會即時同步到 3D 角色，名片可複製分享。
            </p>
          </div>
          <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="grid gap-5 md:grid-cols-[230px_1fr]">
            <div className="rounded-[22px] bg-[#173b34] p-5 text-[#fff8ea]">
              <div className="flex flex-col items-center text-center">
                <AvatarPreview profile={profile} size="large" />
                <div className="mt-3 text-[19px] font-black leading-none">{profile.name}</div>
                <div className="mt-1.5 text-[12px] font-semibold opacity-55">#{profile.tag}</div>
                <div className="mt-4 grid w-full grid-cols-3 gap-1.5">
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[17px] font-black">{visitedZones.length}</div>
                    <div className="text-[10px] opacity-45">分區</div>
                  </div>
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[17px] font-black">{badges.length}</div>
                    <div className="text-[10px] opacity-45">徽章</div>
                  </div>
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[17px] font-black">{stamps.length}</div>
                    <div className="text-[10px] opacity-45">印章</div>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-[12px] font-bold transition hover:bg-white/8"
                onClick={copyCard}
              >
                <Copy size={12} />
                複製我的名片
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="eyebrow" htmlFor="profile-name">
                  <Palette size={11} />
                  島民名字
                </label>
                <input
                  id="profile-name"
                  className="mt-2 w-full rounded-xl border border-[#173b34]/12 bg-white/55 px-3.5 py-3 text-[14px] font-bold outline-none transition focus:border-[#F2785C]"
                  value={profile.name}
                  maxLength={14}
                  onChange={(event) => updateProfile({ name: event.target.value })}
                />
              </div>

              <div>
                <div className="eyebrow mb-2">身份標籤</div>
                <div className="flex flex-wrap gap-1.5">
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

              <div>
                <div className="eyebrow mb-2">髮型</div>
                <div className="flex flex-wrap gap-1.5">
                  {HAIR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      className={`rounded-xl border px-3 py-2 text-[12px] font-bold transition ${
                        profile.hairStyle === style.id
                          ? "border-[#173b34] bg-[#173b34] text-[#fff8ea]"
                          : "border-[#173b34]/12 bg-white/50 hover:bg-white"
                      }`}
                      onClick={() => updateProfile({ hairStyle: style.id })}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <SwatchPicker
                  label="膚色"
                  colors={SKIN_TONES}
                  value={profile.skin}
                  onChange={(skin) => updateProfile({ skin })}
                />
                <SwatchPicker
                  label="髮色"
                  colors={HAIR_COLORS}
                  value={profile.hair}
                  onChange={(hair) => updateProfile({ hair })}
                />
                <SwatchPicker
                  label="服裝"
                  colors={OUTFITS}
                  value={profile.outfit}
                  onChange={(outfit) => updateProfile({ outfit })}
                />
                <SwatchPicker
                  label="配件亮色"
                  colors={ACCENTS}
                  value={profile.accent}
                  onChange={(accent) => updateProfile({ accent })}
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#173b34]/10 bg-white/40 p-3.5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#E3F3EA] text-[#2B755C]">
                    <Check size={15} />
                  </span>
                  <div>
                    <div className="text-[12px] font-extrabold">造型即時套用</div>
                    <div className="text-[11px] opacity-45">回到島上就能看見新造型</div>
                  </div>
                </div>
                <button type="button" className="btn-primary !min-h-9 !px-4 text-[12px]" onClick={closePanel}>
                  完成
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SwatchPicker({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: string[];
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div>
      <div className="eyebrow mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={`${label} ${color}`}
            className={`avatar-option ${value === color ? "selected" : ""}`}
            style={{ background: color }}
            onClick={() => onChange(color)}
          />
        ))}
      </div>
    </div>
  );
}
