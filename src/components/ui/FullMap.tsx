"use client";

import { MapPin, Navigation, X } from "lucide-react";
import { ZONES } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

function project(x: number, z: number) {
  return {
    x: 30 + ((x + 26) / 66) * 280,
    y: 28 + ((z + 26) / 52) * 236,
  };
}

export default function FullMap() {
  const activePanel = useGameStore((state) => state.activePanel);
  const zone = useGameStore((state) => state.zone);
  const position = useGameStore((state) => state.position);
  const visitedZones = useGameStore((state) => state.visitedZones);
  const teleportTo = useGameStore((state) => state.teleportTo);
  const closePanel = useGameStore((state) => state.closePanel);

  if (activePanel !== "map") return null;
  const playerPoint = project(position[0], position[1]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell medium" role="dialog" aria-modal="true" aria-labelledby="map-title">
        <div className="modal-header">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[#173b34] text-[#F4C95D]">
              <Navigation size={20} />
            </span>
            <div>
              <div className="eyebrow">
                <MapPin size={11} />
                Island Fast Travel
              </div>
              <h2 id="map-title" className="mt-1 text-[22px] font-black tracking-tight">
                全島地圖
              </h2>
              <p className="mt-0.5 text-[12px] opacity-45">
                點選任一島嶼分區，即刻傳送到該區入口。
              </p>
            </div>
          </div>
          <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="overflow-hidden rounded-[22px] border border-[#173b34]/8 bg-[#A7E0D8]/40">
              <svg viewBox="0 0 340 296" className="block h-auto w-full" role="img" aria-label="南大島全島地圖">
                <defs>
                  <linearGradient id="fullSea" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#D1F0E9" />
                    <stop offset="1" stopColor="#83D1C7" />
                  </linearGradient>
                  <filter id="fullShadow" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#174D44" floodOpacity="0.2" />
                  </filter>
                </defs>
                <rect width="340" height="296" fill="url(#fullSea)" />
                <path
                  d="M34 141C38 95 64 61 112 47c30-9 56 3 75-14 34-30 92-18 118 16 21 27 21 61 13 88-11 36-40 49-79 58-38 9-59 41-97 43-44 2-83-27-94-66-4-14-5-25-4-31Z"
                  fill="#F2DBAA"
                  filter="url(#fullShadow)"
                />
                <path
                  d="M51 140c6-35 28-62 68-74 29-9 54 2 72-12 29-23 75-15 96 13 17 23 18 52 11 75-9 30-34 40-66 48-34 9-54 34-85 35-38 2-73-22-83-53-3-12-5-22-4-32Z"
                  fill="#BFE3A4"
                />
                <path
                  d="M51 140c6-35 28-62 68-74 29-9 54 2 72-12 29-23 75-15 96 13 17 23 18 52 11 75-9 30-34 40-66 48-34 9-54 34-85 35-38 2-73-22-83-53-3-12-5-22-4-32Z"
                  fill="none"
                  stroke="#F7FBDF"
                  strokeWidth="2.5"
                  strokeDasharray="4 6"
                />
                <path
                  d="M178 144 97 156M178 144l82 12M178 144l-43-51M178 144l47-51M178 144l3 82"
                  stroke="#FFF9E8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="4 7"
                />
                <path
                  d="M67 61c10-10 23-17 37-21M235 40c18 2 33 10 45 23M62 206c10 14 23 23 40 28"
                  stroke="#FFFDF4"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.55"
                  fill="none"
                />
                {ZONES.map((item) => {
                  const point = project(item.position[0], item.position[1]);
                  const isActive = item.id === zone;
                  return (
                    <g
                      key={item.id}
                      className="zone-dot"
                      role="button"
                      tabIndex={0}
                      onClick={() => teleportTo(item.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") teleportTo(item.id);
                      }}
                    >
                      <title>{`${item.name}｜快速傳送`}</title>
                      {isActive ? (
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r="30"
                          fill="none"
                          stroke={item.color}
                          strokeWidth="2"
                          opacity="0.5"
                        />
                      ) : null}
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r={isActive ? 22 : 18}
                        fill={item.color}
                        stroke="#FFF9E8"
                        strokeWidth={isActive ? 4 : 3}
                      />
                      <text x={point.x} y={point.y + 5.5} textAnchor="middle" fontSize="15">
                        {item.icon}
                      </text>
                      <text
                        x={point.x}
                        y={point.y + 34}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="900"
                        fill="#173B34"
                      >
                        {item.shortName}
                      </text>
                    </g>
                  );
                })}
                <circle cx={playerPoint.x} cy={playerPoint.y} r="9" fill="#FFF9E8" opacity="0.9" />
                <circle cx={playerPoint.x} cy={playerPoint.y} r="5.5" fill="#F2785C" stroke="#173B34" strokeWidth="2" />
              </svg>
              <div className="flex items-center justify-between border-t border-[#173b34]/8 bg-white/40 px-3.5 py-2.5 text-[11px] font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F2785C]" />
                  你的位置
                </span>
                <span className="opacity-40">已探索 {visitedZones.length} / {ZONES.length} 分區</span>
              </div>
            </div>

            <div className="space-y-2">
              {ZONES.map((item) => {
                const isActive = item.id === zone;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 ${
                      isActive
                        ? "border-transparent bg-[#173b34] text-[#fff8ea]"
                        : "border-[#173b34]/9 bg-white/45 hover:bg-white/80"
                    }`}
                    onClick={() => teleportTo(item.id)}
                  >
                    <span
                      className="grid h-10 w-10 flex-none place-items-center rounded-xl text-[19px]"
                      style={{ background: isActive ? "rgba(255,255,255,.14)" : `${item.color}22` }}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[12px] font-black">{item.name}</span>
                        {isActive ? (
                          <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-bold">
                            目前位置
                          </span>
                        ) : null}
                      </div>
                      <div className={`mt-0.5 truncate text-[10px] font-medium ${isActive ? "text-white/45" : "opacity-40"}`}>
                        {item.realWorld}
                      </div>
                    </div>
                    <span
                      className={`flex-none rounded-lg px-2 py-1 text-[10px] font-black ${
                        isActive ? "bg-white/15" : "bg-[#173b34]/6"
                      }`}
                    >
                      傳送
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#173b34]/8 bg-[#173b34]/[0.03] p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-white text-[13px]">
                💡
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] leading-relaxed opacity-50">
                  走近學院 NPC、地標或傳送門時，畫面下方會出現互動提示。按 <b className="font-black">E</b>{" "}
                  開啟導覽或使用傳送門。
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
                  <span className="rounded-full bg-white/70 px-2 py-1">府城路線：校門 → 宿舍 → 操場 → 紅樓 → 圖書館</span>
                  <span className="rounded-full bg-white/70 px-2 py-1">人文路線：紅樓 → 誠正 → 思誠 → 文薈 → 柏楊館</span>
                  <span className="rounded-full bg-white/70 px-2 py-1">雙校區：府城傳送門 → 榮譽校區 → 返回府城</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
