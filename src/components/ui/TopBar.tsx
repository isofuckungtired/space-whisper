"use client";

import { useEffect, useState } from "react";
import { Compass, LogOut, MapPin, UserRound } from "lucide-react";
import { ZONE_BY_ID } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";
import { AvatarPreview } from "./AvatarPreview";

export default function TopBar() {
  const zone = useGameStore((state) => state.zone);
  const profile = useGameStore((state) => state.profile);
  const openPanel = useGameStore((state) => state.openPanel);
  const user = useGameStore((state) => state.user);
  const logout = useGameStore((state) => state.logout);
  const liteMode = useGameStore((state) => state.liteMode);
  const setLiteMode = useGameStore((state) => state.setLiteMode);
  const openGuide = useGameStore((state) => state.openGuide);
  const [online, setOnline] = useState(128);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setOnline((value) => Math.max(116, Math.min(146, value + Math.round((Math.random() - 0.5) * 6))));
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  const activeZone = ZONE_BY_ID[zone];

  return (
    <header className="top-bar">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          <svg width="29" height="29" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="33" r="18" fill="#F4C95D" />
            <path
              d="M14 39c5 4 12 6 18 6s13-2 18-6c-4 8-10 12-18 12s-14-4-18-12Z"
              fill="#75C7A5"
            />
            <path d="M33 33c-1-7 2-12 8-15-1 6-4 10-8 15Z" fill="#173B34" />
            <path d="M33 34c-5-4-10-5-15-3 4 4 9 5 15 3Z" fill="#173B34" />
            <path d="M32 32v14" stroke="#173B34" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <div className="brand-title">南大島</div>
          <div className="brand-sub">NUTN Island · Campus RPG</div>
        </div>
      </div>

      <div className="zone-pill glass">
        <span className="zone-icon" aria-hidden="true">
          {activeZone.icon}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <MapPin size={10} className="opacity-45" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-45">
              Current Zone
            </span>
          </div>
          <div className="mt-0.5 truncate text-[13px] font-black leading-none">
            {activeZone.name}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          className="glass grid h-10 w-10 place-items-center rounded-full text-[#173b34]/70 hover:text-[#173b34]"
          onClick={openGuide}
          aria-label="開啟新手引導"
          title="新手引導"
        >
          <Compass size={15} />
        </button>
        <button type="button" className="glass hidden items-center gap-2 rounded-full px-3.5 py-2.5 text-[12px] font-semibold sm:flex" onClick={() => setLiteMode(!liteMode)} title="3D 卡住時可切換輕量模式">
          {liteMode ? "輕量模式" : "3D 模式"}
        </button>
        <div className="glass hidden items-center gap-2 rounded-full px-3.5 py-2.5 sm:flex">
          <span className="status-dot" />
          <span className="font-display text-[12px] font-bold tabular-nums">{online}</span>
          <span className="text-[12px] font-semibold opacity-45">島民在線</span>
        </div>
        <button
          type="button"
          className="avatar-chip"
          onClick={() => openPanel("profile")}
          aria-label="開啟角色名片與紙娃娃"
        >
          <AvatarPreview profile={profile} />
          <span className="avatar-chip-name pr-1 text-left">
            <span className="block text-[10px] font-medium leading-none opacity-50">
              {user ? `@${user}` : profile.tag}
            </span>
            <span className="mt-1 block max-w-[90px] truncate text-[12px] font-extrabold leading-none">
              {profile.name}
            </span>
          </span>
          <UserRound size={13} className="opacity-45" />
        </button>
        {user ? (
          <button type="button" className="glass grid h-10 w-10 place-items-center rounded-full text-[#173b34]/70 hover:text-[#173b34]" onClick={logout} aria-label="登出" title="登出">
            <LogOut size={15} />
          </button>
        ) : null}
      </div>
    </header>
  );
}
