"use client";

import { BookMarked, Check, Gem, MessageCircle, Sparkles, Stamp } from "lucide-react";
import { useGameStore } from "@/store/useGameStore";

export default function QuestPanel() {
  const talkedColleges = useGameStore((state) => state.talkedColleges);
  const advisorMessages = useGameStore((state) => state.advisorMessages);
  const stamps = useGameStore((state) => state.stamps);
  const favorites = useGameStore((state) => state.favorites);
  const collectedItems = useGameStore((state) => state.collectedItems);
  const openPanel = useGameStore((state) => state.openPanel);

  const tasks = [
    {
      icon: MessageCircle,
      label: "拜訪 2 個學院公會",
      detail: `${Math.min(talkedColleges.length, 2)} / 2`,
      done: talkedColleges.length >= 2,
    },
    {
      icon: Sparkles,
      label: "和 AI 學長姐聊聊",
      detail: advisorMessages > 0 ? "已解鎖" : "尚未對話",
      done: advisorMessages > 0,
    },
    {
      icon: Stamp,
      label: "收集 3 枚校園印章",
      detail: `${Math.min(stamps.length, 3)} / 3（全島 ${stamps.length}/10）`,
      done: stamps.length >= 3,
    },
    {
      icon: BookMarked,
      label: "收藏第一個感興趣的學系",
      detail: favorites.length ? `${favorites.length} 個收藏` : "從系所圖鑑開始",
      done: favorites.length > 0,
    },
    {
      icon: Gem,
      label: "收集 3 個校園彩蛋",
      detail: `${Math.min(collectedItems.length, 3)} / 3（全島 ${collectedItems.length}/12）`,
      done: collectedItems.length >= 3,
    },
  ];

  const completed = tasks.filter((task) => task.done).length;
  const progress = Math.round((completed / tasks.length) * 100);

  return (
    <aside className="quest-card glass" aria-label="今日探索任務">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            今日探索
          </div>
          <div className="section-title mt-2">島民冒險手冊</div>
          <p className="mt-1 text-[12px] leading-relaxed opacity-50">
            冬日學期 · 招生探索週
          </p>
        </div>
        <div
          className="progress-ring"
          style={{ "--value": progress } as React.CSSProperties}
          aria-label={`任務完成度 ${progress}%`}
        >
          <span className="progress-ring-inner">{progress}%</span>
        </div>
      </div>

      <div className="mt-3">
        {tasks.map((task) => {
          const Icon = task.icon;
          return (
            <div key={task.label} className="task-row">
              <span className={`task-check ${task.done ? "done" : ""}`}>
                {task.done ? <Check size={13} strokeWidth={3} /> : <Icon size={11} />}
              </span>
              <div className="min-w-0 flex-1">
                <div
                  className={`text-[12px] font-bold leading-tight ${
                    task.done ? "opacity-40 line-through" : ""
                  }`}
                >
                  {task.label}
                </div>
                <div className="mt-0.5 text-[11px] font-medium opacity-40">{task.detail}</div>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => openPanel("backpack")}
        className="mt-3 flex w-full items-center justify-between rounded-xl bg-[#173b34] px-3 py-2.5 text-[12px] font-bold text-[#fff8ea] transition hover:-translate-y-0.5"
      >
        <span className="flex items-center gap-2">
          <BookMarked size={13} />
          打開升學背包
        </span>
        <span className="font-display text-[11px] opacity-50">B</span>
      </button>
    </aside>
  );
}
