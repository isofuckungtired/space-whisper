"use client";

import { useState } from "react";
import {
  Award,
  Backpack as BackpackIcon,
  Check,
  Download,
  GraduationCap,
  MapPin,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { ALL_DEPARTMENTS, COLLEGES } from "@/lib/knowledge";
import { LANDMARKS, ZONE_BY_ID } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

type BackpackTab = "departments" | "badges" | "stamps";

export default function Backpack() {
  const activePanel = useGameStore((state) => state.activePanel);
  const closePanel = useGameStore((state) => state.closePanel);
  const favorites = useGameStore((state) => state.favorites);
  const badges = useGameStore((state) => state.badges);
  const stamps = useGameStore((state) => state.stamps);
  const visitedZones = useGameStore((state) => state.visitedZones);
  const profile = useGameStore((state) => state.profile);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);
  const teleportTo = useGameStore((state) => state.teleportTo);
  const openCollege = useGameStore((state) => state.openCollege);
  const startTrial = useGameStore((state) => state.startTrial);
  const openAdvisor = useGameStore((state) => state.openAdvisor);
  const addToast = useGameStore((state) => state.addToast);
  const [tab, setTab] = useState<BackpackTab>("departments");

  if (activePanel !== "backpack") return null;

  const favoriteDepartments = ALL_DEPARTMENTS.filter((department) =>
    favorites.includes(department.id),
  );

  const exportGuide = () => {
    const lines = [
      "NUTN ISLAND · 個人化南大升學攻略摘要",
      "====================================",
      `島民：${profile.name}（#${profile.tag}）`,
      `匯出日期：${new Date().toLocaleDateString("zh-TW")}`,
      `探索分區：${visitedZones.length} / 6`,
      `學院徽章：${badges.length} / 6`,
      `校園印章：${stamps.length} / ${LANDMARKS.length}`,
      "",
      "▍收藏學系",
      ...(favoriteDepartments.length
        ? favoriteDepartments.map((department, index) =>
            [
              `${index + 1}. ${department.name}（${department.collegeName}）`,
              `   特色：${department.tags.join("、")}`,
              `   所屬分區：${ZONE_BY_ID[COLLEGES.find((college) => college.id === department.collegeId)?.zone ?? "zone1"].name}`,
              `   未來出路：${department.careers.join("、")}`,
              `   推薦特質：${department.traits.join("、")}`,
              `   亮點課程：${department.keyCourses.join("、")}`,
            ].join("\n"),
          )
        : ["尚未收藏學系。前往系所圖鑑或詢問 AI 學長姐，開始建立你的清單。"]),
      "",
      "▍已解鎖學院徽章",
      ...(badges.length
        ? badges.map((id) => {
            const college = COLLEGES.find((item) => item.id === id);
            return `・${college?.name ?? id} — ${college?.trial.title ?? "學院試煉"}`;
          })
        : ["尚未解鎖徽章，去挑戰各學院的 30 秒試煉吧！"]),
      "",
      "▍數位集章護照",
      ...(stamps.length
        ? stamps.map((id) => {
            const landmark = LANDMARKS.find((item) => item.id === id);
            return `・${landmark?.name ?? id} — ${landmark?.funFact ?? ""}`;
          })
        : ["尚未收集校園印章。"]),
      "",
      "▍下一步建議",
      "1. 預約參加南大招生說明會，確認目標學系的最新簡章與採計科目。",
      "2. 用學習歷程整理 2–3 個能展現興趣與問題解決能力的故事。",
      "3. 親自走訪校園，和在校生聊聊課程與生活。",
      "",
      "本摘要由 NUTN Island 產生。招生資訊請以國立臺南大學當年度官方公告為準。",
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `NUTN-Island-升學攻略-${profile.name}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    addToast({
      title: "升學攻略已下載",
      detail: "收藏的學系、徽章與集章紀錄都整理好了",
      tone: "success",
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell medium" role="dialog" aria-modal="true" aria-labelledby="backpack-title">
        <div className="modal-header">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[#173b34] text-[#F4C95D]">
              <BackpackIcon size={21} />
            </span>
            <div>
              <div className="eyebrow">
                <Sparkles size={11} />
                My Adventure Bag
              </div>
              <h2 id="backpack-title" className="mt-1 text-[22px] font-black tracking-tight">
                我的升學背包
              </h2>
              <p className="mt-0.5 text-[12px] opacity-45">
                把心動的學系、徽章與印章一起帶走。
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn-primary hidden !min-h-9 !px-3.5 text-[12px] sm:inline-flex"
              onClick={exportGuide}
            >
              <Download size={13} />
              匯出攻略摘要
            </button>
            <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="mini-stat">
              <div className="mini-stat-value text-[#F2785C]">{favorites.length}</div>
              <div className="mt-1 text-[11px] font-semibold opacity-45">收藏學系</div>
            </div>
            <div className="mini-stat">
              <div className="mini-stat-value text-[#4F8DDF]">{badges.length}</div>
              <div className="mt-1 text-[11px] font-semibold opacity-45">學院徽章</div>
            </div>
            <div className="mini-stat">
              <div className="mini-stat-value text-[#D5A23C]">{stamps.length}</div>
              <div className="mt-1 text-[11px] font-semibold opacity-45">校園印章</div>
            </div>
            <div className="mini-stat">
              <div className="mini-stat-value text-[#4FA477]">{visitedZones.length}</div>
              <div className="mt-1 text-[11px] font-semibold opacity-45">探索分區</div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-5 border-b border-[#173b34]/8">
            <button
              type="button"
              className={`panel-tab ${tab === "departments" ? "active" : ""}`}
              onClick={() => setTab("departments")}
            >
              收藏學系 · {favorites.length}
            </button>
            <button
              type="button"
              className={`panel-tab ${tab === "badges" ? "active" : ""}`}
              onClick={() => setTab("badges")}
            >
              學院徽章 · {badges.length}
            </button>
            <button
              type="button"
              className={`panel-tab ${tab === "stamps" ? "active" : ""}`}
              onClick={() => setTab("stamps")}
            >
              集章護照 · {stamps.length}
            </button>
          </div>

          {tab === "departments" ? (
            <div className="mt-4">
              {favoriteDepartments.length ? (
                <div className="grid gap-3 lg:grid-cols-2">
                  {favoriteDepartments.map((department) => {
                    const college = COLLEGES.find((item) => item.id === department.collegeId);
                    return (
                      <article
                        key={department.id}
                        className="dept-card"
                        style={{ "--dept-color": college?.color ?? "#2E7D6E" } as React.CSSProperties}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="text-[13px] font-black">{department.name}</h3>
                              <span className="chip !py-0.5 !text-[10px]">{college?.name}</span>
                            </div>
                            <div className="mt-1 text-[11px] font-medium opacity-45">
                              {department.tags.join(" · ")}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="icon-button !h-8 !w-8 !rounded-[10px] text-[#9E3E2D]"
                            onClick={() => toggleFavorite(department.id)}
                            aria-label={`移除 ${department.name}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <p className="mt-2 text-[12px] leading-relaxed opacity-60">
                          {department.summary}
                        </p>
                        <div className="mt-2 text-[11px] font-semibold opacity-50">
                          出路：{department.careers.join(" · ")}
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold opacity-35">
                            {ZONE_BY_ID[college?.zone ?? "zone1"].name}
                          </span>
                          <button
                            type="button"
                            className="btn-secondary !min-h-7 !px-2.5 text-[11px]"
                            onClick={() => {
                              if (!college) return;
                              teleportTo(college.zone);
                              openCollege(college.id);
                            }}
                          >
                            <MapPin size={10} />
                            前往系館
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-[#FFF3DC] text-[#9B7020]">
                    <GraduationCap size={23} />
                  </span>
                  <div className="text-[13px] font-black">背包裡還沒有學系</div>
                  <p className="max-w-sm text-[12px] leading-relaxed opacity-50">
                    走進系所圖鑑收藏感興趣的學系，或讓 AI 學長姐依你的興趣推薦。所有收藏都能匯出成升學攻略。
                  </p>
                  <button
                    type="button"
                    className="btn-primary mt-2 !min-h-9 !px-4 text-[12px]"
                    onClick={() => openAdvisor("chat")}
                  >
                    <Sparkles size={12} />
                    問問 AI 學長姐
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {tab === "badges" ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COLLEGES.map((college) => {
                const unlocked = badges.includes(college.id);
                return (
                  <article
                    key={college.id}
                    className={`relative overflow-hidden rounded-2xl border p-4 transition ${
                      unlocked
                        ? "border-transparent text-white"
                        : "border-[#173b34]/9 bg-white/35 opacity-65"
                    }`}
                    style={unlocked ? { background: college.color } : undefined}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`grid h-11 w-11 place-items-center rounded-xl text-[21px] ${
                        unlocked ? "bg-white/18" : "bg-[#173b34]/6 grayscale"
                      }`}>
                        {college.emoji}
                      </span>
                      {unlocked ? (
                        <span className="rounded-full bg-white/20 px-2 py-1 text-[10px] font-black tracking-wider">
                          UNLOCKED
                        </span>
                      ) : (
                        <span className="chip !text-[10px]">尚未解鎖</span>
                      )}
                    </div>
                    <div className="mt-3 text-[13px] font-black">{college.name}</div>
                    <div className={`mt-0.5 text-[11px] font-medium ${unlocked ? "text-white/55" : "opacity-45"}`}>
                      {college.trial.title}
                    </div>
                    <button
                      type="button"
                      className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[11px] font-bold transition ${
                        unlocked
                          ? "bg-white/15 hover:bg-white/25"
                          : "border border-[#173b34]/10 bg-white/50 hover:bg-white"
                      }`}
                      onClick={() => {
                        teleportTo(college.zone);
                        startTrial(college.id);
                      }}
                    >
                      {unlocked ? <Check size={11} /> : <Award size={11} />}
                      {unlocked ? "再玩一次" : "前往挑戰"}
                    </button>
                  </article>
                );
              })}
            </div>
          ) : null}

          {tab === "stamps" ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LANDMARKS.map((landmark) => {
                const collected = stamps.includes(landmark.id);
                const zone = ZONE_BY_ID[landmark.zone];
                return (
                  <article key={landmark.id} className={`stamp-card ${collected ? "collected" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[12px] font-black">{landmark.name}</div>
                        <div className="mt-0.5 text-[10px] font-semibold opacity-40">{zone.name}</div>
                      </div>
                      <span className="stamp-mark">{collected ? landmark.icon : "?"}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[10px] font-medium leading-relaxed opacity-45">
                        {collected ? "數位印章已收藏" : "靠近地標按 E 收集"}
                      </span>
                      <button
                        type="button"
                        className="text-[10px] font-black underline decoration-current underline-offset-2 opacity-55 transition hover:opacity-100"
                        onClick={() => teleportTo(landmark.zone)}
                      >
                        前往分區
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="border-t border-[#173b34]/8 bg-[#173b34]/[0.025] px-5 py-3 sm:hidden">
          <button type="button" className="btn-primary w-full" onClick={exportGuide}>
            <Download size={13} />
            匯出個人化升學攻略
          </button>
        </div>
      </div>
    </div>
  );
}
