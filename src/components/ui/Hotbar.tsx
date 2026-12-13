"use client";

import {
  Backpack,
  Compass,
  Heart,
  Map,
  MessageCircle,
  Sparkles,
  UserRound,
} from "lucide-react";
import { QUICK_CHATS } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

export default function Hotbar() {
  const activePanel = useGameStore((state) => state.activePanel);
  const advisorTab = useGameStore((state) => state.advisorTab);
  const favorites = useGameStore((state) => state.favorites);
  const badges = useGameStore((state) => state.badges);
  const openPanel = useGameStore((state) => state.openPanel);
  const openAdvisor = useGameStore((state) => state.openAdvisor);
  const say = useGameStore((state) => state.say);

  const items = [
    {
      key: "advisor",
      label: "AI 學長姐",
      shortcut: "Q",
      icon: Sparkles,
      active: activePanel === "advisor" && advisorTab === "chat",
      onClick: () => openAdvisor("chat"),
    },
    {
      key: "aptitude",
      label: "轉職神殿",
      shortcut: "T",
      icon: Compass,
      active: activePanel === "advisor" && advisorTab === "aptitude",
      onClick: () => openAdvisor("aptitude"),
      count: badges.length || undefined,
    },
    {
      key: "backpack",
      label: "升學背包",
      shortcut: "B",
      icon: Backpack,
      active: activePanel === "backpack",
      onClick: () => openPanel("backpack"),
      count: favorites.length || undefined,
    },
    {
      key: "wishing",
      label: "許願牆",
      shortcut: "H",
      icon: Heart,
      active: activePanel === "wishing",
      onClick: () => openPanel("wishing"),
    },
    {
      key: "profile",
      label: "我的角色",
      shortcut: "P",
      icon: UserRound,
      active: activePanel === "profile",
      onClick: () => openPanel("profile"),
    },
    {
      key: "map",
      label: "全島地圖",
      shortcut: "M",
      icon: Map,
      active: activePanel === "map",
      onClick: () => openPanel("map"),
    },
  ];

  return (
    <div className="hotbar-wrap">
      <div className="quick-chat-row glass" aria-label="快速喊話">
        <span className="pl-2 pr-1 text-[11px] font-black uppercase tracking-[0.12em] opacity-35">
          喊話
        </span>
        {QUICK_CHATS.slice(0, 5).map((message) => (
          <button
            key={message}
            type="button"
            className="quick-chat"
            onClick={() => say(message)}
            title="讓頭頂出現氣泡短語"
          >
            {message}
          </button>
        ))}
      </div>

      <nav className="hotbar glass" aria-label="主要功能選單">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              className={`hotbar-item ${item.active ? "active" : ""}`}
              onClick={item.onClick}
              aria-label={`${item.label}（快捷鍵 ${item.shortcut}）`}
              title={`${item.label} · ${item.shortcut}`}
            >
              <span className="hotbar-icon">
                <Icon size={18} strokeWidth={2.2} />
                {item.count ? <span className="badge-count">{item.count}</span> : null}
              </span>
              <span className="hotbar-label">{item.label}</span>
              <span className="hotkey">{item.shortcut}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export function MobileMapButton() {
  const openPanel = useGameStore((state) => state.openPanel);
  return (
    <button
      type="button"
      className="mobile-map-btn glass"
      onClick={() => openPanel("map")}
      aria-label="開啟全島地圖"
    >
      <Map size={21} />
    </button>
  );
}

export function SocialToastIcon() {
  return <MessageCircle size={14} />;
}
