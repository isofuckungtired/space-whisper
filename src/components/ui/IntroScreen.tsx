"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Compass, GraduationCap, LogIn, Map, Sparkles, UserPlus, Wifi } from "lucide-react";
import type { IdentityTag } from "@/lib/types";
import { getSession, loginAccount, registerAccount } from "@/lib/auth";
import { useGameStore } from "@/store/useGameStore";
import { AvatarPreview } from "./AvatarPreview";

const TAGS: IdentityTag[] = [
  "準大一新生",
  "高中生探險家",
  "南大在校生",
  "學長姐",
  "家長旅人",
];

const FEATURES = [
  { icon: Map, text: "6 大島嶼分區" },
  { icon: GraduationCap, text: "21 系 + 1 學程" },
  { icon: Sparkles, text: "AI 學長姐" },
  { icon: Wifi, text: "即時同樂" },
];

export default function IntroScreen() {
  const profile = useGameStore((state) => state.profile);
  const updateProfile = useGameStore((state) => state.updateProfile);
  const enterIsland = useGameStore((state) => state.enterIsland);
  const setUser = useGameStore((state) => state.setUser);
  const liteMode = useGameStore((state) => state.liteMode);
  const setLiteMode = useGameStore((state) => state.setLiteMode);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState(profile.name);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUsername(session);
      setName((prev) => (prev && prev !== "南大島的新朋友" ? prev : session));
    }
  }, []);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      if (mode === "register") {
        const res = await registerAccount(username, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        const finalName = name.trim() || username.trim() || "南大島的新朋友";
        updateProfile({ name: finalName });
        setUser(username.trim());
        enterIsland();
      } else {
        const res = await loginAccount(username, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        const finalName = name.trim() || res.username || "南大島的新朋友";
        updateProfile({ name: finalName });
        setUser(res.username);
        enterIsland();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="intro-screen">
      <div className="intro-inner">
        <section className="intro-copy">
          <span className="intro-badge">
            <span className="status-dot" />
            NUTN ISLAND · OPEN CAMPUS 2026
          </span>

          <h1 className="intro-title font-display">
            南大島
            <span className="mt-3 block font-sans text-[clamp(20px,2.6vw,34px)] font-black tracking-[-0.04em] text-[#FFF8EA]/85">
              把升學探索，變成一場島嶼冒險。
            </span>
          </h1>
          <div className="intro-en">NUTN ISLAND</div>

          <p className="intro-desc">
            免下載的 2.5D RPG 虛擬校園。走進紅樓、潛入實驗室、在濕地遇見黑面琵鷺，
            與南大的學長姐和同屆新生一起，找到最適合你的那座系館。
          </p>

          <div className="intro-features">
            {FEATURES.map(({ icon: Icon, text }) => (
              <span key={text} className="intro-feature">
                <Icon size={12} />
                {text}
              </span>
            ))}
          </div>

          <div className="intro-ticker">
            <Compass size={12} />
            <span>國立臺南大學 · 府城校區／榮譽校區／七股生態</span>
            <span className="hidden h-px w-10 bg-[#fff8ea]/25 sm:block" />
            <span className="hidden sm:inline">WEBGL · MOBILE READY</span>
          </div>
        </section>

        <aside className="passport-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-display text-[11px] font-bold tracking-[0.16em] opacity-40">
                ISLAND PASSPORT
              </div>
              <div className="mt-1 text-[19px] font-black leading-none">登入你的島民身分</div>
              <p className="mt-1.5 text-[12px] leading-relaxed opacity-55">
                先註冊或登入，才能進入南大島開始探索。
              </p>
            </div>
            <AvatarPreview profile={{ ...profile, name: name || profile.name }} size="large" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#173b34]/[0.05] p-1.5">
            <button
              type="button"
              className={`rounded-xl px-3 py-2 text-[12px] font-bold transition ${mode === "login" ? "bg-[#173b34] text-[#fff8ea]" : "text-[#173b34]/70 hover:bg-white/60"}`}
              onClick={() => { setMode("login"); setError(null); }}
            >
              <span className="inline-flex items-center gap-1.5"><LogIn size={13} />登入</span>
            </button>
            <button
              type="button"
              className={`rounded-xl px-3 py-2 text-[12px] font-bold transition ${mode === "register" ? "bg-[#173b34] text-[#fff8ea]" : "text-[#173b34]/70 hover:bg-white/60"}`}
              onClick={() => { setMode("register"); setError(null); }}
            >
              <span className="inline-flex items-center gap-1.5"><UserPlus size={13} />註冊</span>
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="eyebrow" htmlFor="auth-username">帳號</label>
              <input
                id="auth-username"
                className="mt-2 w-full rounded-xl border border-[#173b34]/12 bg-white/55 px-4 py-3 text-[14px] font-bold outline-none transition focus:border-[#F2785C]"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="例如：nutn2026"
                maxLength={20}
                autoComplete="username"
              />
            </div>
            <div>
              <label className="eyebrow" htmlFor="auth-password">密碼</label>
              <input
                id="auth-password"
                type="password"
                className="mt-2 w-full rounded-xl border border-[#173b34]/12 bg-white/55 px-4 py-3 text-[14px] font-bold outline-none transition focus:border-[#F2785C]"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={mode === "register" ? "至少 4 碼" : "輸入密碼"}
                maxLength={40}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
              />
            </div>
            <div>
              <label className="eyebrow" htmlFor="island-name">島民暱稱</label>
              <input
                id="island-name"
                className="mt-2 w-full rounded-xl border border-[#173b34]/12 bg-white/55 px-4 py-3 text-[14px] font-bold outline-none transition focus:border-[#F2785C]"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="你想在島上被怎麼稱呼？"
                maxLength={14}
              />
            </div>
          </div>

          <div className="mt-5">
            <div className="eyebrow mb-2">你的身份</div>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`tag-select ${profile.tag === tag ? "selected" : ""}`}
                  onClick={() => updateProfile({ tag })}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {error ? <div className="mt-4 rounded-xl bg-[#F2785C]/10 px-3 py-2 text-[12px] font-semibold text-[#B24A36]">{error}</div> : null}

          <button type="button" className="btn-primary mt-5 w-full" onClick={() => void submit()} disabled={busy}>
            {busy ? "處理中..." : mode === "register" ? "註冊並開始冒險" : "登入並開始冒險"}
            <ArrowRight size={16} />
          </button>
          <button type="button" className="mt-3 w-full text-center text-[11px] font-semibold text-[#173b34]/55 underline underline-offset-2" onClick={() => setLiteMode(!liteMode)}>
            {liteMode ? "已選輕量模式（不載入 3D）" : "電腦卡住？先切換輕量模式（不載入 3D）"}
          </button>
          <p className="mt-2 text-center text-[11px] leading-relaxed opacity-40">
            {mode === "register" ? "註冊資料儲存在本機瀏覽器（示範版，未接後端）。" : "還沒有帳號？切換到「註冊」建立一個。"}
          </p>
        </aside>
      </div>
    </div>
  );
}
