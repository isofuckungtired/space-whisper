"use client";

import { ChevronRight } from "lucide-react";
import { COLLEGES } from "@/lib/knowledge";
import { COLLECTIBLES, LANDMARK_BY_ID } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";

export default function NearPrompt() {
  const near = useGameStore((state) => state.nearInteraction);
  const activePanel = useGameStore((state) => state.activePanel);
  const openCollege = useGameStore((state) => state.openCollege);
  const openLandmark = useGameStore((state) => state.openLandmark);
  const collectItem = useGameStore((state) => state.collectItem);

  if (!near || activePanel) return null;

  const college = near.type === "npc" ? COLLEGES.find((item) => item.id === near.id) : null;
  const landmark = near.type === "landmark" ? LANDMARK_BY_ID[near.id] : null;
  const collectible = near.type === "collectible" ? COLLECTIBLES.find((i) => i.id === near.id) : null;

  if (!college && !landmark && !collectible) return null;

  const label = college
    ? `與 ${college.npc.name} 聊聊 ${college.name}`
    : landmark
      ? `查看「${landmark?.name}」實景導覽`
      : `撿起「${collectible?.emoji} ${collectible?.name}」`;

  const handleOpen = () => {
    if (college) openCollege(college.id);
    if (landmark) openLandmark(landmark.id);
    if (collectible) collectItem(collectible.id);
  };

  return (
    <button type="button" className="near-prompt" onClick={handleOpen}>
      <span className="keycap">E</span>
      <span className="text-left text-[12px] font-semibold">{label}</span>
      <ChevronRight size={14} className="opacity-45" />
    </button>
  );
}
