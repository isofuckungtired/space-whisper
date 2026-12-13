"use client";

import { useEffect, useState } from "react";
import { Heart, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { SEED_WISHES } from "@/data/world";
import type { Wish } from "@/lib/types";
import { useGameStore } from "@/store/useGameStore";

const STORAGE_KEY = "nutn-island-wishes-v1";

function formatWhen(iso: string) {
  const time = new Date(iso).getTime();
  const diff = Date.now() - time;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "剛剛";
  if (minutes < 60) return `${minutes} 分鐘前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小時前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} 天前`;
  return new Date(iso).toLocaleDateString("zh-TW");
}

export default function WishingWall() {
  const activePanel = useGameStore((state) => state.activePanel);
  const closePanel = useGameStore((state) => state.closePanel);
  const profile = useGameStore((state) => state.profile);
  const addToast = useGameStore((state) => state.addToast);
  const [wishes, setWishes] = useState<Wish[]>(SEED_WISHES);
  const [message, setMessage] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Wish[];
        if (Array.isArray(parsed) && parsed.length) {
          setWishes([...parsed, ...SEED_WISHES.filter((seed) => !parsed.some((item) => item.id === seed.id))]);
        }
      }
    } catch {
      // Ignore corrupted local storage and show the seeded wall.
    }
  }, []);

  const persist = (nextWishes: Wish[]) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextWishes));
    } catch {
      // Local storage may be disabled; the wall still works for this session.
    }
  };

  const submitWish = () => {
    const text = message.trim();
    if (!text) return;
    if (text.length > 120) {
      addToast({ title: "心願太長了", detail: "請控制在 120 字以內", tone: "warm" });
      return;
    }

    const newWish: Wish = {
      id: `wish-${Date.now()}`,
      name: profile.name || "無名島民",
      tag: profile.tag,
      message: text,
      createdAt: new Date().toISOString(),
      likes: 0,
    };

    const next = [newWish, ...wishes];
    setWishes(next);
    persist(next);
    setMessage("");
    addToast({
      title: "心願已掛上紅樓",
      detail: "願它在南大的某個午後被實現",
      tone: "warm",
    });
  };

  const likeWish = (id: string) => {
    if (likedIds.includes(id)) return;
    const next = wishes.map((wish) =>
      wish.id === id ? { ...wish, likes: wish.likes + 1 } : wish,
    );
    setWishes(next);
    setLikedIds((current) => [...current, id]);
    persist(next);
  };

  if (activePanel !== "wishing") return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell narrow" role="dialog" aria-modal="true" aria-labelledby="wish-title">
        <div className="modal-header">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[#A34C3A] text-[#FFF4DA]">
              <Heart size={20} />
            </span>
            <div>
              <div className="eyebrow">
                <Sparkles size={11} />
                Red Building Wishing Wall
              </div>
              <h2 id="wish-title" className="mt-1 text-[22px] font-black tracking-tight">
                紅樓許願牆
              </h2>
              <p className="mt-0.5 text-[12px] opacity-45">
                把想對南大說的話，留在這面牆上。非同步留言，學長姐會看見。
              </p>
            </div>
          </div>
          <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="relative overflow-hidden rounded-2xl border border-[#A34C3A]/15 bg-[#FFF4DA] p-4">
            <div className="pointer-events-none absolute -right-6 -top-9 text-[88px] opacity-10">🏮</div>
            <div className="relative flex items-start gap-3">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-[#A34C3A] text-[13px] font-black text-white">
                {profile.name.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[12px] font-black">{profile.name}</span>
                  <span className="chip coral !py-0.5 !text-[10px]">#{profile.tag}</span>
                </div>
                <textarea
                  className="mt-2 w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-[#173b34] outline-none placeholder:text-[#173b34]/30"
                  rows={3}
                  value={message}
                  maxLength={120}
                  placeholder="寫下你的心願、對未來的想像，或想問南大學長姐的一句話…"
                  onChange={(event) => setMessage(event.target.value)}
                />
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-medium opacity-35">{message.length} / 120 字</span>
                  <button
                    type="button"
                    className="btn-primary !min-h-8 !bg-[#A34C3A] !px-3.5 text-[12px]"
                    onClick={submitWish}
                    disabled={!message.trim()}
                  >
                    <Send size={11} />
                    掛上心願
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="eyebrow">
              <MessageCircle size={11} />
              島民心願 · {wishes.length}
            </div>
            <span className="text-[10px] font-medium opacity-30">本機 Demo 儲存</span>
          </div>

          <div className="mt-2 space-y-2.5">
            {wishes.map((wish) => {
              const liked = likedIds.includes(wish.id);
              return (
                <article key={wish.id} className="wish-card">
                  <div className="flex items-start gap-3">
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-[#173b34]/7 text-[12px] font-black">
                      {wish.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[12px] font-black">{wish.name}</span>
                        <span className="chip !py-0.5 !text-[10px]">#{wish.tag}</span>
                        <span className="ml-auto text-[10px] font-medium opacity-30">
                          {formatWhen(wish.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12px] leading-relaxed opacity-70">{wish.message}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          className={`flex items-center gap-1 text-[11px] font-bold transition ${
                            liked ? "text-[#C45743]" : "opacity-40 hover:opacity-80"
                          }`}
                          onClick={() => likeWish(wish.id)}
                          aria-label="給這則心願一個愛心"
                        >
                          <Heart size={12} fill={liked ? "currentColor" : "none"} />
                          {wish.likes}
                        </button>
                        <span className="flex items-center gap-1 text-[11px] font-medium opacity-30">
                          <MessageCircle size={11} />
                          紅樓牆上
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-4 text-center text-[10px] leading-relaxed opacity-30">
            許願牆為非同步公開留言。正式版將以 Firebase Firestore 儲存並提供檢舉機制。
          </p>
        </div>
      </div>
    </div>
  );
}
