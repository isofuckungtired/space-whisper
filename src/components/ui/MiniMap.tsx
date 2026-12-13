"use client";

import { Expand, Navigation } from "lucide-react";
import { ZONES } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

const MAP_W = 260;
const MAP_H = 168;

function project(x: number, z: number) {
  return {
    x: 24 + ((x + 22) / 44) * 212,
    y: 19 + ((z + 22) / 44) * 130,
  };
}

export default function MiniMap() {
  const zone = useGameStore((state) => state.zone);
  const position = useGameStore((state) => state.position);
  const teleportTo = useGameStore((state) => state.teleportTo);
  const openPanel = useGameStore((state) => state.openPanel);
  const playerPoint = project(position[0], position[1]);
  const activeZone = ZONES.find((item) => item.id === zone) ?? ZONES[0];

  return (
    <aside className="minimap-card glass" aria-label="南大島小地圖與快速傳送">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="eyebrow">
            <Navigation size={11} />
            Island Map
          </div>
          <div className="mt-1.5 text-[13px] font-black">{activeZone.name}</div>
        </div>
        <button
          type="button"
          onClick={() => openPanel("map")}
          className="icon-button !h-8 !w-8 !rounded-[10px]"
          aria-label="開啟全島地圖"
        >
          <Expand size={14} />
        </button>
      </div>

      <div className="mt-2 overflow-hidden rounded-2xl border border-[#173b34]/8 bg-[#a7e0d8]/40">
        <svg
          className="minimap-svg"
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          role="img"
          aria-label="南大島六區地圖"
        >
          <defs>
            <linearGradient id="seaFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#C8EEE7" />
              <stop offset="1" stopColor="#82D2C8" />
            </linearGradient>
            <filter id="islandShadow" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#174D44" floodOpacity="0.2" />
            </filter>
          </defs>
          <rect width={MAP_W} height={MAP_H} fill="url(#seaFill)" />
          <path
            d="M27 81c3-26 20-47 49-55 20-5 39 2 52-8 24-17 64-10 81 11 14 18 15 38 8 55-8 21-28 28-55 33-27 5-42 23-68 24-31 2-58-15-65-37-2-8-2-15-2-23Z"
            fill="#F2DBAA"
            filter="url(#islandShadow)"
          />
          <path
            d="M39 80c4-20 19-36 44-43 20-6 38 1 51-7 20-13 51-8 65 9 11 14 12 31 6 45-7 17-24 22-46 27-24 5-38 19-60 20-26 2-50-12-57-30-2-7-3-14-3-21Z"
            fill="#BFE3A4"
          />
          <path
            d="M39 80c4-20 19-36 44-43 20-6 38 1 51-7 20-13 51-8 65 9 11 14 12 31 6 45-7 17-24 22-46 27-24 5-38 19-60 20-26 2-50-12-57-30-2-7-3-14-3-21Z"
            fill="none"
            stroke="#EAF5CF"
            strokeWidth="2"
            strokeDasharray="3 5"
            opacity="0.8"
          />
          <path
            d="M132 82 69 91M132 82l67 9M132 82l-33-30M132 82l37-30M132 82l2 55"
            stroke="#FFF9E8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="3 5"
            opacity="0.85"
          />
          <path
            d="M49 35c8-8 18-13 29-16M176 22c14 1 26 7 35 17M44 121c8 11 18 18 31 22"
            stroke="#FFFDF4"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.5"
            fill="none"
          />
          <path
            d="M184 130c6-3 11-3 17 0M195 138c4-2 7-2 11 0M26 60c4-2 7-2 11 0"
            stroke="#E9FBF6"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />

          {ZONES.map((item) => {
            const point = project(item.position[0], item.position[1]);
            const isActive = item.id === zone;
            return (
              <g
                key={item.id}
                className="zone-dot"
                onClick={() => teleportTo(item.id)}
                role="button"
                tabIndex={0}
                aria-label={`快速傳送到${item.name}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") teleportTo(item.id);
                }}
              >
                <title>{`${item.name}｜點擊快速傳送`}</title>
                {isActive && (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r="17"
                    fill="none"
                    stroke={item.color}
                    strokeWidth="1.5"
                    opacity="0.6"
                  />
                )}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isActive ? 12 : 10}
                  fill={item.color}
                  stroke="#FFF9E8"
                  strokeWidth={isActive ? 3 : 2}
                />
                <text
                  x={point.x}
                  y={point.y + 3.3}
                  textAnchor="middle"
                  fontSize="9"
                  aria-hidden="true"
                >
                  {item.icon}
                </text>
                <text
                  x={point.x}
                  y={point.y + 24}
                  textAnchor="middle"
                  fontSize="6.2"
                  fontWeight="800"
                  fill="#173B34"
                  opacity="0.7"
                >
                  {item.shortName.slice(0, 2)}
                </text>
              </g>
            );
          })}

          <circle cx={playerPoint.x} cy={playerPoint.y} r="7" fill="#FFF9E8" opacity="0.85" />
          <circle cx={playerPoint.x} cy={playerPoint.y} r="4" fill="#F2785C" stroke="#173B34" strokeWidth="1.3" />
          <circle
            cx={playerPoint.x}
            cy={playerPoint.y}
            r="10"
            fill="none"
            stroke="#F2785C"
            strokeWidth="1.5"
            opacity="0.4"
          >
            <animate attributeName="r" values="7;13;7" dur="2.8s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.55;0;0.55" dur="2.8s" repeatCount="indefinite" />
          </circle>
        </svg>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold opacity-50">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#F2785C]" />
          你的位置
        </div>
        <div className="text-[11px] font-semibold opacity-40">點地標快速傳送</div>
      </div>
    </aside>
  );
}
