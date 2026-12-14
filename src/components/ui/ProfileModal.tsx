"use client";

import { Check, Copy, Download, Palette, Share2, Sparkles, X } from "lucide-react";
import type { AvatarProfile, IdentityTag } from "@/lib/types";
import { LANDMARKS, COLLECTIBLES } from "@/data/world";
import { ALL_DEPARTMENTS } from "@/lib/knowledge";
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

async function buildCardImage(opts: {
  profile: AvatarProfile;
  visitedZones: number;
  badges: number;
  stamps: number;
  favorites: number;
  collectedItems: number;
  recommended: string[];
}) {
  const W = 1200;
  const H = 760;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // background
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#9FDED6");
  g.addColorStop(0.55, "#D6EFE6");
  g.addColorStop(1, "#8ED4CE");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // decorative blobs
  ctx.fillStyle = "rgba(255,247,207,0.75)";
  ctx.beginPath(); ctx.ellipse(140, 110, 90, 90, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(242,220,169,0.9)";
  ctx.beginPath(); ctx.ellipse(980, 640, 420, 120, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(133,190,120,0.9)";
  ctx.beginPath(); ctx.ellipse(980, 600, 340, 92, 0, 0, Math.PI * 2); ctx.fill();

  // main card
  ctx.save();
  ctx.shadowColor = "rgba(23,59,52,0.18)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 18;
  roundRect(ctx, 70, 70, W - 140, H - 140, 36);
  ctx.fillStyle = "rgba(255,249,238,0.84)";
  ctx.fill();
  ctx.restore();
  roundRect(ctx, 70, 70, W - 140, H - 140, 36);
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // left panel
  roundRect(ctx, 110, 110, 320, 540, 28);
  ctx.fillStyle = "#173B34";
  ctx.fill();

  // avatar circle
  const ax = 270, ay = 250, ar = 92;
  ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fillStyle = "#F6EBDD"; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(255,248,234,0.35)"; ctx.stroke();
  // simple avatar body
  ctx.beginPath(); ctx.arc(ax, ay + 10, 44, 0, Math.PI * 2); ctx.fillStyle = opts.profile.skin; ctx.fill();
  ctx.fillStyle = opts.profile.outfit;
  roundRect(ctx, ax - 54, ay + 52, 108, 70, 26); ctx.fill();
  // hair
  ctx.fillStyle = opts.profile.hair;
  if (opts.profile.hairStyle === "beanie") {
    roundRect(ctx, ax - 48, ay - 38, 96, 46, 20); ctx.fill();
    ctx.fillStyle = opts.profile.accent; roundRect(ctx, ax - 50, ay - 2, 100, 12, 6); ctx.fill();
  } else if (opts.profile.hairStyle === "bun") {
    ctx.beginPath(); ctx.arc(ax, ay - 8, 48, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(ax, ay - 52, 16, 0, Math.PI * 2); ctx.fillStyle = opts.profile.hair; ctx.fill();
  } else if (opts.profile.hairStyle === "short") {
    ctx.beginPath(); ctx.arc(ax, ay - 6, 48, Math.PI, 0); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(ax, ay - 8, 50, Math.PI, 0); ctx.fill();
    roundRect(ctx, ax - 52, ay - 10, 20, 58, 10); ctx.fill();
    roundRect(ctx, ax + 32, ay - 10, 20, 58, 10); ctx.fill();
  }
  // eyes
  ctx.fillStyle = "#2D2520";
  ctx.beginPath(); ctx.arc(ax - 14, ay + 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ax + 14, ay + 8, 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2D2520"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(ax, ay + 22, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // accent
  ctx.fillStyle = opts.profile.accent;
  ctx.beginPath(); ctx.arc(ax + 52, ay + 72, 10, 0, Math.PI * 2); ctx.fill();

  // name/tag
  ctx.fillStyle = "#FFF8EA";
  ctx.textAlign = "center";
  ctx.font = "900 34px 'Noto Sans TC', sans-serif";
  ctx.fillText(opts.profile.name || "南大島民", ax, 405);
  ctx.font = "700 18px 'Noto Sans TC', sans-serif";
  ctx.fillStyle = "rgba(255,248,234,0.68)";
  ctx.fillText(`#${opts.profile.tag}`, ax, 438);

  // stats
  const stats = [
    { v: String(opts.visitedZones), l: "分區" },
    { v: String(opts.badges), l: "徽章" },
    { v: String(opts.stamps), l: "印章" },
    { v: String(opts.collectedItems), l: "彩蛋" },
  ];
  const sw = 62, gap = 10, startX = ax - (stats.length * sw + (stats.length - 1) * gap) / 2;
  stats.forEach((st, i) => {
    const x = startX + i * (sw + gap);
    roundRect(ctx, x, 470, sw, 72, 14);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.fillStyle = "#FFF8EA";
    ctx.font = "900 28px Outfit, sans-serif";
    ctx.fillText(st.v, x + sw / 2, 505);
    ctx.fillStyle = "rgba(255,248,234,0.55)";
    ctx.font = "700 13px 'Noto Sans TC', sans-serif";
    ctx.fillText(st.l, x + sw / 2, 530);
  });

  // right side
  ctx.textAlign = "left";
  ctx.fillStyle = "#2E7D6E";
  ctx.font = "800 22px Outfit, sans-serif";
  ctx.fillText("NUTN ISLAND  ·  ISLANDER PASSPORT", 470, 155);
  ctx.fillStyle = "#173B34";
  ctx.font = "900 74px 'Noto Sans TC', sans-serif";
  ctx.fillText("南大島民護照", 465, 235);
  ctx.fillStyle = "#355F57";
  ctx.font = "700 26px 'Noto Sans TC', sans-serif";
  ctx.fillText("國立臺南大學 2.5D 校園探索成就", 470, 282);

  // progress bars
  const bars = [
    { label: "分區探索", value: opts.visitedZones, max: 6, color: "#F2785C" },
    { label: "學院徽章", value: opts.badges, max: 6, color: "#4F8DDF" },
    { label: "校園印章", value: opts.stamps, max: 6, color: "#2E9B87" },
    { label: "彩蛋收集", value: opts.collectedItems, max: 8, color: "#D5A23C" },
  ];
  let by = 340;
  bars.forEach((b) => {
    ctx.fillStyle = "#355F57";
    ctx.font = "700 18px 'Noto Sans TC', sans-serif";
    ctx.fillText(b.label, 470, by);
    ctx.textAlign = "right";
    ctx.fillStyle = "#173B34";
    ctx.font = "800 18px Outfit, sans-serif";
    ctx.fillText(`${b.value} / ${b.max}`, 1080, by);
    ctx.textAlign = "left";
    roundRect(ctx, 470, by + 12, 610, 14, 7);
    ctx.fillStyle = "rgba(23,59,52,0.10)";
    ctx.fill();
    const pct = Math.max(0, Math.min(1, b.value / b.max));
    roundRect(ctx, 470, by + 12, Math.max(14, 610 * pct), 14, 7);
    ctx.fillStyle = b.color;
    ctx.fill();
    by += 62;
  });

  // recommended
  ctx.fillStyle = "#355F57";
  ctx.font = "700 18px 'Noto Sans TC', sans-serif";
  ctx.fillText("推薦/收藏系所", 470, 600);
  const rec = (opts.recommended.length ? opts.recommended : ["去島上探索，收藏你的第一個系所"]).slice(0, 3);
  let rx = 470;
  rec.forEach((name) => {
    ctx.font = "700 18px 'Noto Sans TC', sans-serif";
    const tw = ctx.measureText(name).width;
    roundRect(ctx, rx, 615, tw + 34, 40, 20);
    ctx.fillStyle = "rgba(23,59,52,0.08)";
    ctx.fill();
    ctx.fillStyle = "#173B34";
    ctx.fillText(name, rx + 17, 641);
    rx += tw + 48;
  });

  // footer
  ctx.fillStyle = "rgba(23,59,52,0.45)";
  ctx.font = "700 18px Outfit, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("nutn-island.vercel.app", 470, 700);
  ctx.textAlign = "right";
  ctx.fillText(new Date().toLocaleDateString("zh-TW"), 1080, 700);

  return canvas;
}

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
  const collectedItems = useGameStore((state) => state.collectedItems);

  if (activePanel !== "profile") return null;

  const recommended = favorites
    .map((id) => ALL_DEPARTMENTS.find((d) => d.id === id)?.name)
    .filter(Boolean) as string[];

  const cardPayload = {
    profile,
    visitedZones: visitedZones.length,
    badges: badges.length,
    stamps: stamps.length,
    favorites: favorites.length,
    collectedItems: collectedItems.length,
    recommended,
  };

  const copyCard = async () => {
    const text = [
      `🎒 ${profile.name} 的南大島名片`,
      `#${profile.tag}`,
      `探索分區：${visitedZones.length} / 6`,
      `學院徽章：${badges.length} / 6`,
      `校園印章：${stamps.length} / ${LANDMARKS.length}`,
      `校園彩蛋：${collectedItems.length} / ${COLLECTIBLES.length}`,
      `收藏學系：${favorites.length} 個`,
      recommended[0] ? `推薦系所：${recommended.slice(0, 3).join("、")}` : "",
      "nutn-island.vercel.app",
    ].filter(Boolean).join("\n");

    try {
      await navigator.clipboard.writeText(text);
      addToast({ title: "名片已複製", detail: "貼到社群和同學分享你的探索成果", tone: "success" });
    } catch {
      addToast({ title: "複製失敗", detail: "請確認瀏覽器是否允許剪貼簿權限" });
    }
  };

  const downloadCard = async () => {
    try {
      const canvas = await buildCardImage(cardPayload);
      const a = document.createElement("a");
      a.download = `nutn-island-passport-${Date.now()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      addToast({ title: "名片圖片已下載", detail: "可以直接分享到社群或傳給朋友", tone: "success" });
    } catch {
      addToast({ title: "匯出失敗", detail: "請稍後再試一次", tone: "ink" });
    }
  };

  const shareCard = async () => {
    try {
      const canvas = await buildCardImage(cardPayload);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      const file = blob ? new File([blob], "nutn-island-passport.png", { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "NUTN Island 南大島民護照",
          text: `${profile.name} 的南大島探索成就：${visitedZones.length}/6 分區、${badges.length}/6 徽章`,
          files: [file],
        });
        addToast({ title: "已開啟分享", detail: "把你的南大島名片分享出去吧", tone: "success" });
        return;
      }
      // fallback to download
      const a = document.createElement("a");
      a.download = `nutn-island-passport-${Date.now()}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      addToast({ title: "已下載名片圖片", detail: "此裝置不支援圖片分享，已改為下載", tone: "warm" });
    } catch {
      // user cancelled share is fine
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
              紙娃娃外觀會即時同步到 3D 角色，名片可下載或分享。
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
                <div className="mt-4 grid w-full grid-cols-4 gap-1.5">
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[16px] font-black">{visitedZones.length}</div>
                    <div className="text-[9px] opacity-45">分區</div>
                  </div>
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[16px] font-black">{badges.length}</div>
                    <div className="text-[9px] opacity-45">徽章</div>
                  </div>
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[16px] font-black">{stamps.length}</div>
                    <div className="text-[9px] opacity-45">印章</div>
                  </div>
                  <div className="rounded-xl bg-white/6 px-1 py-2">
                    <div className="font-display text-[16px] font-black">{collectedItems.length}</div>
                    <div className="text-[9px] opacity-45">彩蛋</div>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-[12px] font-bold transition hover:bg-white/8"
                onClick={copyCard}
              >
                <Copy size={12} />
                複製文字名片
              </button>
              <button
                type="button"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F4C95D] py-2.5 text-[12px] font-bold text-[#173b34] transition hover:brightness-105"
                onClick={downloadCard}
              >
                <Download size={12} />
                下載名片圖片
              </button>
              <button
                type="button"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2.5 text-[12px] font-bold transition hover:bg-white/8"
                onClick={shareCard}
              >
                <Share2 size={12} />
                一鍵分享成就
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
