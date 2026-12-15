"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AvatarProfile,
  CollegeId,
  PanelId,
  ZoneId,
} from "@/lib/types";
import { FAST_TRAVEL_POSITIONS, ZONES } from "@/data/world";

export interface NearInteraction {
  type: "npc" | "landmark" | "collectible" | "portal";
  id: string;
}

export interface Toast {
  id: number;
  title: string;
  detail?: string;
  tone?: "ink" | "success" | "warm";
}

interface GameState {
  hasEntered: boolean;
  user: string | null;
  liteMode: boolean;
  profile: AvatarProfile;
  position: [number, number];
  zone: ZoneId;
  cameraZoom: number;
  activePanel: PanelId;
  activeCollegeId: CollegeId | null;
  activeLandmarkId: string | null;
  trialCollegeId: CollegeId | null;
  advisorTab: "chat" | "aptitude";
  nearInteraction: NearInteraction | null;
  quickChat: string | null;
  favorites: string[];
  badges: CollegeId[];
  stamps: string[];
  visitedZones: ZoneId[];
  talkedColleges: CollegeId[];
  advisorMessages: number;
  collectedItems: string[];
  hasSeenGuide: boolean;
  guideOpen: boolean;
  toasts: Toast[];
  enterIsland: () => void;
  leaveIsland: () => void;
  setUser: (user: string | null) => void;
  setLiteMode: (v: boolean) => void;
  logout: () => void;
  setPosition: (position: [number, number], zone: ZoneId) => void;
  setZone: (zone: ZoneId) => void;
  teleportTo: (zone: ZoneId, position?: [number, number]) => void;
  setCameraZoom: (zoom: number) => void;
  setNearInteraction: (near: NearInteraction | null) => void;
  openPanel: (panel: Exclude<PanelId, null>) => void;
  openAdvisor: (tab?: "chat" | "aptitude") => void;
  closePanel: () => void;
  openCollege: (collegeId: CollegeId) => void;
  openLandmark: (landmarkId: string) => void;
  startTrial: (collegeId: CollegeId) => void;
  say: (message: string) => void;
  toggleFavorite: (departmentId: string) => void;
  awardBadge: (collegeId: CollegeId) => void;
  collectStamp: (landmarkId: string) => void;
  collectItem: (itemId: string) => void;
  markGuideSeen: () => void;
  openGuide: () => void;
  closeGuide: () => void;
  updateProfile: (profile: Partial<AvatarProfile>) => void;
  bumpAdvisor: () => void;
  addToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      hasEntered: false,
      user: null,
      liteMode: false,
      profile: {
        name: "無名島民",
        tag: "準大一新生",
        skin: "#F3C9A5",
        hair: "#4A342A",
        hairStyle: "bob",
        outfit: "#2E7D6E",
        accent: "#F4C95D",
      },
      position: FAST_TRAVEL_POSITIONS.zone1,
      zone: "zone1",
      cameraZoom: 1,
      activePanel: null,
      activeCollegeId: null,
      activeLandmarkId: null,
      trialCollegeId: null,
      advisorTab: "chat",
      nearInteraction: null,
      quickChat: null,
      favorites: [],
      badges: [],
      stamps: [],
      visitedZones: ["zone1"],
      talkedColleges: [],
      advisorMessages: 0,
      collectedItems: [],
      hasSeenGuide: false,
      guideOpen: false,
      toasts: [],

      enterIsland: () => set({ hasEntered: true }),

      leaveIsland: () =>
        set({
          activePanel: null,
          activeCollegeId: null,
          activeLandmarkId: null,
          trialCollegeId: null,
        }),

      setUser: (user) => set({ user }),
      setLiteMode: (liteMode) => set({ liteMode }),
      logout: () => {
        if (typeof window !== 'undefined') localStorage.removeItem('nutn-island-session-v1');
        set({ user: null, hasEntered: false, activePanel: null, activeCollegeId: null, activeLandmarkId: null, trialCollegeId: null, nearInteraction: null });
      },

      setPosition: (position, zone) =>
        set((state) => ({
          position,
          zone,
          visitedZones: state.visitedZones.includes(zone)
            ? state.visitedZones
            : [...state.visitedZones, zone],
        })),

      setZone: (zone) =>
        set((state) => ({
          zone,
          visitedZones: state.visitedZones.includes(zone)
            ? state.visitedZones
            : [...state.visitedZones, zone],
        })),

      teleportTo: (zone, position) => {
        const target = ZONES.find((item) => item.id === zone);
        set((state) => ({
          position: position ?? FAST_TRAVEL_POSITIONS[zone],
          zone,
          visitedZones: state.visitedZones.includes(zone)
            ? state.visitedZones
            : [...state.visitedZones, zone],
          activePanel: null,
          activeCollegeId: null,
          activeLandmarkId: null,
          nearInteraction: null,
        }));
        get().addToast({
          title: `抵達 ${target?.name ?? "南大島"}`,
          detail: target?.subtitle,
          tone: "ink",
        });
      },

      setCameraZoom: (zoom) => set({ cameraZoom: Math.min(1.5, Math.max(0.72, zoom)) }),

      setNearInteraction: (nearInteraction) => set({ nearInteraction }),

      openPanel: (activePanel) => set({ activePanel }),

      openAdvisor: (tab = "chat") => set({ activePanel: "advisor", advisorTab: tab }),

      closePanel: () =>
        set({
          activePanel: null,
          activeCollegeId: null,
          activeLandmarkId: null,
          trialCollegeId: null,
        }),

      openCollege: (collegeId) =>
        set((state) => ({
          activePanel: "dept",
          activeCollegeId: collegeId,
          talkedColleges: state.talkedColleges.includes(collegeId)
            ? state.talkedColleges
            : [...state.talkedColleges, collegeId],
        })),

      openLandmark: (landmarkId) => set({ activePanel: "landmark", activeLandmarkId: landmarkId }),

      startTrial: (collegeId) =>
        set({
          activePanel: "trial",
          trialCollegeId: collegeId,
          activeCollegeId: collegeId,
        }),


      say: (message) => {
        set({ quickChat: message });
        window.setTimeout(() => {
          if (get().quickChat === message) {
            set({ quickChat: null });
          }
        }, 4200);
      },

      toggleFavorite: (departmentId) => {
        const isFav = get().favorites.includes(departmentId);
        set((state) => ({
          favorites: isFav
            ? state.favorites.filter((id) => id !== departmentId)
            : [...state.favorites, departmentId],
        }));
        get().addToast({
          title: isFav ? "已從背包移除" : "已收藏到升學背包",
          detail: isFav ? undefined : "可隨時匯出你的個人化升學攻略",
          tone: isFav ? "ink" : "success",
        });
      },


      awardBadge: (collegeId) => {
        if (get().badges.includes(collegeId)) return;
        set((state) => ({ badges: [...state.badges, collegeId] }));
        get().addToast({
          title: "學院徽章解鎖！",
          detail: "你的南大島冒險紀錄又亮了一格",
          tone: "success",
        });
      },

      collectStamp: (landmarkId) => {
        if (get().stamps.includes(landmarkId)) return;
        set((state) => ({ stamps: [...state.stamps, landmarkId] }));
        get().addToast({
          title: "數位集章 +1",
          detail: "集滿六枚印章，解鎖南大島旅人稱號",
          tone: "warm",
        });
      },

      collectItem: (itemId) => {
        if (get().collectedItems.includes(itemId)) return;
        set((state) => ({
          collectedItems: [...state.collectedItems, itemId],
          nearInteraction:
            state.nearInteraction?.type === "collectible" && state.nearInteraction.id === itemId
              ? null
              : state.nearInteraction,
        }));
        get().addToast({
          title: "發現校園彩蛋！",
          detail: "你收集到一個南大島小物件，冒險紀錄 +1",
          tone: "success",
        });
      },

      markGuideSeen: () => set({ hasSeenGuide: true, guideOpen: false }),

      openGuide: () => set({ guideOpen: true }),

      closeGuide: () => set({ guideOpen: false, hasSeenGuide: true }),

      updateProfile: (profile) =>
        set((state) => ({ profile: { ...state.profile, ...profile } })),

      bumpAdvisor: () => set((state) => ({ advisorMessages: state.advisorMessages + 1 })),

      addToast: (toast) => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        set((state) => ({ toasts: [...state.toasts.slice(-3), { ...toast, id }] }));
        window.setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
        }, 3800);
      },

      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) })),
    }),
    {
      name: "nutn-island-save-v1",
      partialize: (state) => ({
        profile: state.profile,
        favorites: state.favorites,
        badges: state.badges,
        stamps: state.stamps,
        visitedZones: state.visitedZones,
        talkedColleges: state.talkedColleges,
        cameraZoom: state.cameraZoom,
        collectedItems: state.collectedItems,
        hasSeenGuide: state.hasSeenGuide,
        liteMode: state.liteMode,
      }),
    },
  ),
);
