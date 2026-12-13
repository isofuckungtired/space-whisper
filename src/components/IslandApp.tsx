"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import { COLLEGES } from "@/lib/knowledge";
import { isTypingTarget } from "@/lib/controls";
import { useGameStore } from "@/store/useGameStore";
import IntroScreen from "./ui/IntroScreen";
import TopBar from "./ui/TopBar";
import QuestPanel from "./ui/QuestPanel";
import MiniMap from "./ui/MiniMap";
import Hotbar, { MobileMapButton } from "./ui/Hotbar";
import NearPrompt from "./ui/NearPrompt";
import VirtualJoystick from "./ui/VirtualJoystick";
import Toasts from "./ui/Toasts";
import DeptModal from "./ui/DeptModal";
import AiAdvisor from "./ui/AiAdvisor";
import Backpack from "./ui/Backpack";
import WishingWall from "./ui/WishingWall";
import LandmarkModal from "./ui/LandmarkModal";
import TrialGame from "./ui/TrialGame";
import FullMap from "./ui/FullMap";
import ProfileModal from "./ui/ProfileModal";

const WorldScene = dynamic(() => import("./canvas/WorldScene"), {
  ssr: false,
  loading: () => (
    <div className="loading-canvas">
      <div className="loading-island">
        <span className="pulse-ring" />
        <span>正在生成南大島…</span>
      </div>
    </div>
  ),
});

function ZoomControls() {
  const cameraZoom = useGameStore((state) => state.cameraZoom);
  const setCameraZoom = useGameStore((state) => state.setCameraZoom);

  return (
    <div
      className="glass absolute bottom-[168px] right-4 z-30 flex flex-col gap-0.5 rounded-2xl p-1 sm:bottom-7 sm:right-6"
      aria-label="鏡頭縮放"
    >
      <button
        type="button"
        className="icon-button !h-9 !w-9 !rounded-xl"
        onClick={() => setCameraZoom(cameraZoom + 0.12)}
        aria-label="拉近鏡頭"
        title="拉近鏡頭（滑鼠滾輪也可縮放）"
      >
        <Plus size={15} />
      </button>
      <button
        type="button"
        className="icon-button !h-9 !w-9 !rounded-xl"
        onClick={() => setCameraZoom(cameraZoom - 0.12)}
        aria-label="拉遠鏡頭"
        title="拉遠鏡頭（滑鼠滾輪也可縮放）"
      >
        <Minus size={15} />
      </button>
    </div>
  );
}

export default function IslandApp() {
  const hasEntered = useGameStore((state) => state.hasEntered);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useGameStore.getState();

      // Escape should always close the current panel, even while an input is focused.
      if (event.key === "Escape") {
        if (state.activePanel) {
          event.preventDefault();
          state.closePanel();
        }
        return;
      }

      if (isTypingTarget(event.target)) return;

      if (!state.hasEntered) return;
      const key = event.key.toLowerCase();

      if (key === "e") {
        if (state.activePanel) return;
        const near = state.nearInteraction;
        if (!near) return;
        event.preventDefault();
        if (near.type === "npc") {
          const college = COLLEGES.find((item) => item.id === near.id);
          if (college) state.openCollege(college.id);
        } else {
          state.openLandmark(near.id);
        }
        return;
      }

      const togglePanel = (panel: "backpack" | "wishing" | "profile" | "map") => {
        event.preventDefault();
        if (state.activePanel === panel) {
          state.closePanel();
        } else {
          state.openPanel(panel);
        }
      };

      switch (key) {
        case "q":
          event.preventDefault();
          if (state.activePanel === "advisor" && state.advisorTab === "chat") {
            state.closePanel();
          } else {
            state.openAdvisor("chat");
          }
          break;
        case "t":
          event.preventDefault();
          if (state.activePanel === "advisor" && state.advisorTab === "aptitude") {
            state.closePanel();
          } else {
            state.openAdvisor("aptitude");
          }
          break;
        case "b":
          togglePanel("backpack");
          break;
        case "h":
          togglePanel("wishing");
          break;
        case "p":
          togglePanel("profile");
          break;
        case "m":
          togglePanel("map");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <main className="app-shell">
      <div className="world-layer" aria-hidden="true">
        <WorldScene />
      </div>
      <div className="world-vignette" aria-hidden="true" />
      <div className="world-grain" aria-hidden="true" />

      {hasEntered ? (
        <>
          <TopBar />
          <QuestPanel />
          <MiniMap />
          <NearPrompt />
          <Hotbar />
          <ZoomControls />
          <VirtualJoystick />
          <MobileMapButton />
          <Toasts />
        </>
      ) : null}

      <DeptModal />
      <AiAdvisor />
      <Backpack />
      <WishingWall />
      <LandmarkModal />
      <TrialGame />
      <FullMap />
      <ProfileModal />

      {!hasEntered ? <IntroScreen /> : null}
    </main>
  );
}
