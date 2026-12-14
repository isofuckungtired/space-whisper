"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  Backpack,
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { COLLEGES } from "@/lib/knowledge";
import { useGameStore } from "@/store/useGameStore";

export default function DeptModal() {
  const activeCollegeId = useGameStore((state) => state.activeCollegeId);
  const activePanel = useGameStore((state) => state.activePanel);
  const favorites = useGameStore((state) => state.favorites);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);
  const closePanel = useGameStore((state) => state.closePanel);
  const startTrial = useGameStore((state) => state.startTrial);
  const [expanded, setExpanded] = useState<string | null>(null);

  const college = COLLEGES.find((item) => item.id === activeCollegeId);
  if (!college || activePanel !== "dept") return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell" role="dialog" aria-modal="true" aria-labelledby="dept-title">
        <div className="modal-header !border-0 !pb-0">
          <div className="w-full">
            <div
              className="college-banner"
              data-emoji={college.emoji}
              style={{ "--banner-color": college.color } as React.CSSProperties}
            >
              <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2 font-display text-[11px] font-bold tracking-[0.16em] text-white/65">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/65" />
                    COLLEGE GUILD · {college.english.toUpperCase()}
                  </div>
                  <h2 id="dept-title" className="mt-2 text-[30px] font-black leading-none tracking-tight">
                    {college.name}
                  </h2>
                  <p className="mt-2 text-[13px] font-semibold text-white/80">{college.tagline}</p>
                  <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-white/65">
                    {college.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <div className="rounded-2xl bg-white/13 px-4 py-3 backdrop-blur">
                    <div className="font-display text-[25px] font-black leading-none">
                      {college.departments.length}
                    </div>
                    <div className="mt-1 text-[10px] font-semibold tracking-[0.1em] text-white/55">
                      {college.id === "science" ? "系所 + 學程" : "學系單位"}
                    </div>
                  </div>
                  <div className="hidden rounded-2xl bg-white/13 px-4 py-3 backdrop-blur sm:block">
                    <div className="text-[11px] font-semibold text-white/55">公會守護者</div>
                    <div className="mt-1 text-[13px] font-black">
                      {college.npc.emoji} {college.npc.name}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="close-button !absolute right-4 top-4 !border-white/20 !bg-white/15 !text-white hover:!bg-white/25"
            onClick={closePanel}
            aria-label="關閉學院圖鑑"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#173b34]/9 bg-[#173b34]/[0.035] p-3.5 sm:flex-row sm:items-center">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white text-[18px] shadow-sm">
              {college.npc.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-black">
                {college.npc.name}
                <span className="ml-1.5 font-medium opacity-40">{college.npc.title}</span>
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed opacity-60">
                「{college.npc.quote}」
              </p>
            </div>
            <button
              type="button"
              className="btn-secondary !min-h-8 flex-none !px-3 text-[12px]"
              onClick={() => startTrial(college.id)}
            >
              <Sparkles size={12} />
              挑戰學院試煉
            </button>
          </div>

          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <div className="eyebrow">
                <GraduationCap size={11} />
                Departments
              </div>
              <h3 className="mt-1 text-[16px] font-black">系所圖鑑</h3>
            </div>
            <span className="chip">點擊課程亮點展開</span>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {college.departments.map((department) => {
              const isFavorite = favorites.includes(department.id);
              const isExpanded = expanded === department.id;
              return (
                <article
                  key={department.id}
                  className="dept-card"
                  style={{ "--dept-color": college.color } as React.CSSProperties}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-[14px] font-black leading-tight">{department.name}</h4>
                        <span className="chip !px-2 !py-0.5 !text-[10px]">{department.degree}</span>
                      </div>
                      <div className="mt-1 font-display text-[10px] font-semibold tracking-[0.04em] opacity-35">
                        {department.english}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(department.id)}
                      className={`grid h-8 w-8 flex-none place-items-center rounded-[10px] border transition ${
                        isFavorite
                          ? "border-[#2E7D6E] bg-[#2E7D6E] text-white"
                          : "border-[#173b34]/12 bg-white/60 text-[#173b34] hover:bg-white"
                      }`}
                      aria-label={isFavorite ? "從背包移除" : "收藏到升學背包"}
                    >
                      {isFavorite ? <Check size={14} /> : <Backpack size={14} />}
                    </button>
                  </div>

                  <p className="mt-2.5 text-[12px] leading-relaxed opacity-62">{department.summary}</p>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {department.tags.map((tag) => (
                      <span key={tag} className="chip !bg-white/70 !px-2 !py-0.5 !text-[10px]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#173b34]/[0.035] p-2.5">
                    <Target size={12} className="mt-0.5 flex-none opacity-45" />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider opacity-40">
                        未來出路
                      </span>
                      <div className="mt-0.5 text-[11px] font-semibold leading-relaxed opacity-70">
                        {department.careers.join(" · ")}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="mt-2.5 flex w-full items-center justify-between rounded-lg px-1 py-1 text-[11px] font-bold opacity-55 transition hover:opacity-100"
                    onClick={() => setExpanded(isExpanded ? null : department.id)}
                    aria-expanded={isExpanded}
                  >
                    <span className="flex items-center gap-1.5">
                      <BookOpen size={11} />
                      課程亮點與適合特質
                    </span>
                    <ChevronDown
                      size={12}
                      className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </button>

                  {isExpanded ? (
                    <div className="mt-2 grid gap-2 rounded-xl bg-white/55 p-2.5 sm:grid-cols-2">
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wider opacity-40">
                          核心課程
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {department.keyCourses.map((course) => (
                            <span key={course} className="chip !bg-[#fff3dc] !px-2 !py-0.5 !text-[10px]">
                              {course}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wider opacity-40">
                          適合這樣的你
                        </div>
                        <div className="mt-1 text-[11px] font-medium leading-relaxed opacity-60">
                          {department.traits.join("、")}
                        </div>
                        {department.highlights?.length ? (
                          <div className="mt-2 text-[10px] leading-relaxed opacity-50">
                            {department.highlights.map((h) => <div key={h}>• {h}</div>)}
                          </div>
                        ) : null}
                      </div>
                      {department.links?.length ? (
                        <div className="sm:col-span-2 border-t border-[#173b34]/8 pt-2 mt-1">
                          <div className="text-[10px] font-black uppercase tracking-wider opacity-40 mb-1.5">官方連結</div>
                          <div className="flex flex-wrap gap-1.5">
                            {department.links.map((link) => (
                              <a
                                key={link.url + link.label}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full border border-[#173b34]/12 bg-white/70 px-2.5 py-1 text-[10px] font-bold text-[#173b34] transition hover:bg-white"
                              >
                                <ExternalLink size={10} />
                                {link.label}
                              </a>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#D5A23C]/25 bg-[#FFF7DF] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-white text-[#8B651A] shadow-sm">
                <Award size={16} />
              </span>
              <div>
                <div className="text-[12px] font-black">南大新生獎學金與助學資源</div>
                <p className="mt-0.5 text-[11px] leading-relaxed opacity-55">
                  依入學管道與成績設有多項獎助，實際名額與資格請以當年度招生簡章為準。
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn-primary !min-h-9 !bg-[#8B651A] !px-4 text-[12px]"
              onClick={() => {
                closePanel();
                startTrial(college.id);
              }}
            >
              開始 30 秒試煉
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
