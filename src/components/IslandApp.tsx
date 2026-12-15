"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import { ALL_DEPARTMENTS, COLLEGES } from "@/lib/knowledge";
import { isTypingTarget } from "@/lib/controls";
import { PORTALS } from "@/data/world";
import { useGameStore } from "@/store/useGameStore";
import IntroScreen from "./ui/IntroScreen";
import TopBar from "./ui/TopBar";
import QuestPanel from "./ui/QuestPanel";
import MiniMap from "./ui/MiniMap";
import Hotbar, { MobileMapButton } from "./ui/Hotbar";
import NearPrompt from "./ui/NearPrompt";
import VirtualJoystick from "./ui/VirtualJoystick";
import Toasts from "./ui/Toasts";
import GuideOverlay from "./ui/GuideOverlay";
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
  // No full-screen loader: keep the island background visible while the 3D
  // bundle loads so entering never looks like another blocking intro screen.
  loading: () => null,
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

function syncUrl(state: {
  activePanel: string | null;
  activeCollegeId: string | null;
  activeLandmarkId: string | null;
  advisorTab: string;
}) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  ["dept", "college", "zone", "landmark", "panel", "tab"].forEach((k) => url.searchParams.delete(k));
  if (state.activePanel === "dept" && state.activeCollegeId) {
    url.searchParams.set("college", state.activeCollegeId);
  } else if (state.activePanel === "landmark" && state.activeLandmarkId) {
    url.searchParams.set("landmark", state.activeLandmarkId);
  } else if (state.activePanel === "advisor") {
    url.searchParams.set("panel", "advisor");
    url.searchParams.set("tab", state.advisorTab);
  } else if (state.activePanel) {
    url.searchParams.set("panel", state.activePanel);
  }
  window.history.replaceState(null, "", url.pathname + (url.search ? url.search : ""));
}

export default function IslandApp() {
  const hasEntered = useGameStore((state) => state.hasEntered);
  const liteMode = useGameStore((state) => state.liteMode);
  const setLiteMode = useGameStore((state) => state.setLiteMode);

  // Deep-link: /?dept=csie or /?college=cs or /?zone=zone4&panel=map
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('lite') === '1') useGameStore.getState().setLiteMode(true);
    if (p.get('lite') === '0') useGameStore.getState().setLiteMode(false);
  }, [setLiteMode]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const dept = params.get("dept");
    const college = params.get("college");
    const zone = params.get("zone");
    const landmark = params.get("landmark");
    const panel = params.get("panel");
    const tab = params.get("tab");

    const apply = () => {
      const state = useGameStore.getState();
      if (zone && ["zone1","zone2","zone3","zone4","zone5","zone6"].includes(zone)) {
        state.teleportTo(zone as "zone1" | "zone2" | "zone3" | "zone4" | "zone5" | "zone6");
      }
      if (dept) {
        const dep = ALL_DEPARTMENTS.find((d) => d.id === dept);
        if (dep) {
          const c = COLLEGES.find((x) => x.id === dep.collegeId);
          if (c) state.teleportTo(c.zone);
          window.setTimeout(() => useGameStore.getState().openCollege(dep.collegeId as never), 120);
          return;
        }
      }
      if (college) {
        const c = COLLEGES.find((x) => x.id === college);
        if (c) {
          state.teleportTo(c.zone);
          window.setTimeout(() => useGameStore.getState().openCollege(c.id), 120);
          return;
        }
      }
      if (landmark) {
        window.setTimeout(() => useGameStore.getState().openLandmark(landmark), 120);
        return;
      }
      if (panel === "advisor") {
        window.setTimeout(() => useGameStore.getState().openAdvisor(tab === "aptitude" ? "aptitude" : "chat"), 120);
      } else if (panel === "backpack" || panel === "wishing" || panel === "profile" || panel === "map") {
        window.setTimeout(() => useGameStore.getState().openPanel(panel), 120);
      }
    };

    if (dept || college || zone || landmark || panel) {
      useGameStore.getState().enterIsland();
      apply();
    }

    let prev = "";
    const unsub = useGameStore.subscribe((state) => {
      const key = [state.activePanel, state.activeCollegeId, state.activeLandmarkId, state.advisorTab].join("|");
      if (key === prev) return;
      prev = key;
      syncUrl(state);
    });
    // Sync initial state once (clears params when no deep link).
    syncUrl(useGameStore.getState());
    return unsub;
  }, []);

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
        } else if (near.type === "landmark") {
          state.openLandmark(near.id);
        } else if (near.type === "collectible") {
          state.collectItem(near.id);
          state.setNearInteraction(null);
        } else if (near.type === "portal") {
          const portal = PORTALS.find((p) => p.id === near.id);
          if (portal) {
            state.teleportTo(portal.targetZone, portal.target);
            state.addToast({ title: portal.name, detail: portal.description, tone: "success" });
            state.setNearInteraction(null);
          }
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
        {hasEntered ? (
          liteMode ? (
            <div className="lite-map-bg">
              <div className="lite-map-card glass">
                <div className="text-[16px] font-black text-[#173b34]">南大島輕量模式</div>
                <div className="mt-1 text-[12px] leading-relaxed opacity-65">
                  3D 已暫停以確保流暢；可正常使用地圖、AI 學長姐、系所圖鑑與任務。
                </div>
                <button type="button" className="btn-primary mt-3 !min-h-9 !px-4 text-[12px]" onClick={() => setLiteMode(false)}>
                  嘗試開啟 3D
                </button>
              </div>
            </div>
          ) : (
            <WorldScene />
          )
        ) : (
          <div className="loading-canvas">
            <div className="loading-island">
              <span className="pulse-ring" />
              <span>準備進入南大島…</span>
            </div>
          </div>
        )}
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
          <GuideOverlay />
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
