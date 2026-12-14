"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  ChevronRight,
  Compass,
  MapPin,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { ALL_DEPARTMENTS, COLLEGES, DEPARTMENT_BY_ID } from "@/lib/knowledge";
import { useGameStore } from "@/store/useGameStore";

interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommended?: string[];
  source?: "gemini" | "knowledge-base";
}

const INITIAL_MESSAGE: ChatEntry = {
  id: "welcome",
  role: "assistant",
  content:
    "嗨，我是南大島的 AI 學長姐 🌊\n\n不管你是正在選系、準備備審，還是單純想逛逛校園，都可以問我。先說說看：你平常最享受做什麼？",
  recommended: [],
};

const QUICK_PROMPTS = [
  "我喜歡寫程式，適合哪些系？",
  "想當老師，南大有哪些選擇？",
  "幫我比較數位學習和資工",
  "備審資料該怎麼準備？",
  "帶我認識環生學院",
  "南大宿舍與社團生活如何？",
];

interface AptitudeOption {
  label: string;
  emoji: string;
  scores: string[];
}

interface AptitudeQuestion {
  prompt: string;
  hint: string;
  options: AptitudeOption[];
}

const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  {
    prompt: "島上發布了組隊任務，你最想選哪個角色？",
    hint: "直覺選一個，不用想太久。",
    options: [
      { label: "打造任務系統的工程師", emoji: "🛠️", scores: ["csie", "ee", "math"] },
      { label: "設計新手引導的學習設計師", emoji: "🧭", scores: ["ilt", "visual", "edu"] },
      { label: "追蹤生態線索的探險家", emoji: "🌿", scores: ["ecosci", "biotech", "green-energy"] },
      { label: "負責開幕演出的表演者", emoji: "🎭", scores: ["drama", "music", "visual"] },
    ],
  },
  {
    prompt: "哪一個校園空間最讓你捨不得離開？",
    hint: "想像你正在那裡度過一個下午。",
    options: [
      { label: "燈亮到深夜的實驗室", emoji: "🔬", scores: ["csie", "ee", "material"] },
      { label: "靠窗的圖書館角落", emoji: "📖", scores: ["chinese", "english", "cnr"] },
      { label: "有風與水鳥的濕地觀察亭", emoji: "🦩", scores: ["ecosci", "green-energy", "biotech"] },
      { label: "正在彩排的黑盒子劇場", emoji: "🎼", scores: ["drama", "music", "visual"] },
    ],
  },
  {
    prompt: "小組報告卡關時，你通常會自然地做什麼？",
    hint: "選最像你的那個。",
    options: [
      { label: "拆解問題、規劃架構", emoji: "🧩", scores: ["csie", "ilt", "math"] },
      { label: "統整資料、上台簡報", emoji: "📊", scores: ["bm", "pam", "english"] },
      { label: "照顧大家的情緒與分工", emoji: "🫶", scores: ["cg", "edu", "sped"] },
      { label: "把內容變得好看又好懂", emoji: "🎨", scores: ["visual", "ilt", "chinese"] },
    ],
  },
  {
    prompt: "十年後，你希望工作帶給你什麼感覺？",
    hint: "不是職稱，而是那個日常瞬間。",
    options: [
      { label: "做出每天被很多人使用的產品", emoji: "💡", scores: ["csie", "ee", "ilt"] },
      { label: "陪伴一個人或一群人變得更好", emoji: "🌱", scores: ["edu", "cg", "sped"] },
      { label: "讓土地與生態被好好守護", emoji: "🌏", scores: ["ecosci", "green-energy", "cnr"] },
      { label: "讓觀眾感受到美與共鳴", emoji: "✨", scores: ["music", "visual", "drama"] },
    ],
  },
  {
    prompt: "如果只能選一門課，你會毫不猶豫選？",
    hint: "最後一題！",
    options: [
      { label: "AI、資料結構與演算法", emoji: "🤖", scores: ["csie", "math", "ee"] },
      { label: "品牌策略與創業實作", emoji: "🚀", scores: ["bm", "pam"] },
      { label: "濕地保育與環境教育", emoji: "💧", scores: ["ecosci", "green-energy", "biotech"] },
      { label: "表演、策展與敘事", emoji: "🎬", scores: ["drama", "visual", "chinese"] },
    ],
  },
];

export default function AiAdvisor() {
  const activePanel = useGameStore((state) => state.activePanel);
  const storeTab = useGameStore((state) => state.advisorTab);
  const closePanel = useGameStore((state) => state.closePanel);
  const openCollege = useGameStore((state) => state.openCollege);
  const teleportTo = useGameStore((state) => state.teleportTo);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);
  const favorites = useGameStore((state) => state.favorites);
  const bumpAdvisor = useGameStore((state) => state.bumpAdvisor);
  const addToast = useGameStore((state) => state.addToast);
  const zone = useGameStore((state) => state.zone);

  const [tab, setTab] = useState<"chat" | "aptitude">(storeTab);
  const zoneName = ({ zone1:"紅樓廣場", zone2:"教育學院區", zone3:"人文與管理學院區", zone4:"理工與永續學院區", zone5:"藝術學院區", zone6:"生態運動生活區" } as Record<string,string>)[zone] ?? "南大島";
  const quickPrompts = [`我現在在${zoneName}，這區有什麼值得看？`, ...QUICK_PROMPTS].slice(0, 6);
  const [messages, setMessages] = useState<ChatEntry[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setTab(storeTab);
  }, [storeTab]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const results = useMemo(() => {
    if (!showResult) return [];
    const scores = new Map<string, number>();
    answers.forEach((answerIndex, qIndex) => {
      const option = APTITUDE_QUESTIONS[qIndex]?.options[answerIndex];
      option?.scores.forEach((id) => scores.set(id, (scores.get(id) ?? 0) + 1));
    });
    return [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, score]) => {
        const department = DEPARTMENT_BY_ID[id];
        return {
          ...department,
          match: Math.min(98, 68 + score * 6),
        };
      })
      .filter((department) => Boolean(department.id));
  }, [answers, showResult]);

  if (activePanel !== "advisor") return null;

  const sendMessage = async (rawMessage?: string) => {
    const text = (rawMessage ?? input).trim();
    if (!text || loading) return;

    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };
    const history = messages
      .filter((message) => message.id !== "welcome")
      .slice(-10)
      .map((message) => ({ role: message.role, content: message.content }));

    const assistantId = `assistant-${Date.now()}`;
    setMessages((current) => [...current, userEntry, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);
    bumpAdvisor();

    const game = useGameStore.getState();
    const context = {
      zone: game.zone,
      collegeId: game.activeCollegeId ?? undefined,
    };

    const patchAssistant = (patch: Partial<ChatEntry>) => {
      setMessages((current) =>
        current.map((m) => (m.id === assistantId ? { ...m, ...patch } : m)),
      );
    };

    try {
      const response = await fetch("/api/chat?stream=1", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({ message: text, history, context }),
      });

      if (!response.ok) throw new Error("Chat request failed");

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream") && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let full = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const parsed = JSON.parse(data) as { type?: string; text?: string; recommended?: string[]; source?: "gemini" | "knowledge-base"; notice?: string };
              if (parsed.type === "delta" && parsed.text) {
                full += parsed.text;
                patchAssistant({ content: full });
              } else if (parsed.type === "done") {
                patchAssistant({
                  content: full || "我剛剛恍神了一下，再問我一次好嗎？",
                  recommended: parsed.recommended ?? [],
                  source: parsed.source,
                });
              }
            } catch {
              // ignore malformed line
            }
          }
        }
        if (!full) patchAssistant({ content: "我剛剛恍神了一下，再問我一次好嗎？" });
      } else {
        const data = (await response.json()) as { reply?: string; recommended?: string[]; source?: "gemini" | "knowledge-base" };
        patchAssistant({
          content: data.reply || "我剛剛恍神了一下，再問我一次好嗎？",
          recommended: data.recommended ?? [],
          source: data.source,
        });
      }
    } catch {
      patchAssistant({
        content: "目前連線有點不穩，但別擔心——你可以先到系所圖鑑看看課程與出路，或稍後再問我一次。",
        recommended: [],
      });
    } finally {
      setLoading(false);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  const openDepartment = (departmentId: string) => {
    const department = ALL_DEPARTMENTS.find((item) => item.id === departmentId);
    if (department) openCollege(department.collegeId as Parameters<typeof openCollege>[0]);
  };

  const travelToDepartment = (departmentId: string) => {
    const department = ALL_DEPARTMENTS.find((item) => item.id === departmentId);
    if (!department) return;
    const college = COLLEGES.find((item) => item.id === department.collegeId);
    if (!college) return;
    teleportTo(college.zone);
    openCollege(college.id);
  };

  const chooseOption = (optionIndex: number) => {
    setSelectedOption(optionIndex);
  };

  const nextQuestion = () => {
    if (selectedOption === null) return;
    const nextAnswers = [...answers, selectedOption];
    setAnswers(nextAnswers);
    setSelectedOption(null);

    if (questionIndex >= APTITUDE_QUESTIONS.length - 1) {
      setShowResult(true);
      bumpAdvisor();
      addToast({
        title: "轉職神殿完成預言！",
        detail: "來看看最適合你的三個南大學系",
        tone: "success",
      });
    } else {
      setQuestionIndex((index) => index + 1);
    }
  };

  const resetQuiz = () => {
    setQuestionIndex(0);
    setSelectedOption(null);
    setAnswers([]);
    setShowResult(false);
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell medium" role="dialog" aria-modal="true" aria-labelledby="advisor-title">
        <div className="modal-header !py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#173b34] text-[#F4C95D]">
              <Bot size={23} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="advisor-title" className="text-[19px] font-black tracking-tight">
                  AI 智慧學長姐
                </h2>
                <span className="chip green !py-0.5">
                  <span className="status-dot !h-1.5 !w-1.5" />
                  ONLINE
                </span>
              </div>
              <p className="mt-0.5 text-[12px] opacity-45">南大招生知識庫 × Gemini · 24 小時在島</p>
            </div>
          </div>
          <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        <div className="grid min-h-0 min-w-0 flex-1 overflow-hidden md:grid-cols-[238px_1fr]">
          <aside className="hidden flex-col border-r border-[#173b34]/8 bg-[#173b34]/[0.025] p-4 md:flex">
            <div className="rounded-2xl bg-[#173b34] p-4 text-[#fff8ea]">
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] text-white/45">
                <Sparkles size={11} />
                ISLAND GUIDE
              </div>
              <p className="mt-2 text-[13px] font-black leading-snug">
                不只看分數，
                <br />
                更看見你的可能性。
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-white/50">
                根據興趣、課程與出路，幫你找到值得親自走一趟的系館。
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/8 px-2.5 py-2 text-[11px]">
                <span className="status-dot" />
                目前在線：小南學姐
              </div>
            </div>

            <div className="mt-4">
              <div className="eyebrow">
                <BookOpen size={11} />
                熱門問題
              </div>
              <div className="mt-2 space-y-1">
                {quickPrompts.slice(0, 4).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="flex w-full items-start gap-1.5 rounded-lg px-2 py-2 text-left text-[11px] font-semibold leading-relaxed opacity-60 transition hover:bg-white hover:opacity-100"
                    onClick={() => {
                      setTab("chat");
                      void sendMessage(prompt);
                    }}
                  >
                    <ChevronRight size={11} className="mt-0.5 flex-none opacity-40" />
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto rounded-xl border border-[#D5A23C]/20 bg-[#FFF7DF] p-2.5 text-[10px] leading-relaxed text-[#725419]">
              招生名額、日期與錄取標準請以當年度官方簡章為準。
            </div>
          </aside>

          <section className="flex min-h-0 min-w-0 flex-col">
            <div className="flex items-center gap-5 border-b border-[#173b34]/8 px-4">
              <button
                type="button"
                className={`panel-tab ${tab === "chat" ? "active" : ""}`}
                onClick={() => setTab("chat")}
              >
                自由問答
              </button>
              <button
                type="button"
                className={`panel-tab ${tab === "aptitude" ? "active" : ""}`}
                onClick={() => setTab("aptitude")}
              >
                轉職神殿 · 性向試煉
              </button>
            </div>

            {tab === "chat" ? (
              <>
                <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
                  {messages.map((message) => (
                    <div key={message.id}>
                      <div
                        className={`flex items-start gap-2 ${
                          message.role === "user" ? "justify-end" : ""
                        }`}
                      >
                        {message.role === "assistant" ? (
                          <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full bg-[#173b34] text-[#F4C95D]">
                            <Sparkles size={13} />
                          </span>
                        ) : null}
                        <div className={`chat-bubble ${message.role === "user" ? "user" : ""}`}>
                          {message.content || (message.role === "assistant" && loading ? (
                            <span className="inline-flex items-center gap-2"><span className="typing-dots"><span /><span /><span /></span>正在翻閱南大招生資料…</span>
                          ) : null)}
                        </div>
                      </div>

                      {message.recommended?.length ? (
                        <div className="ml-9 mt-2 flex flex-wrap gap-1.5">
                          {message.recommended.map((id) => {
                            const department = DEPARTMENT_BY_ID[id];
                            if (!department) return null;
                            return (
                              <button
                                key={id}
                                type="button"
                                className="chip coral !py-1.5 transition hover:brightness-95"
                                onClick={() => openDepartment(id)}
                              >
                                <GraduationCapIcon />
                                {department.name}
                                <ArrowRight size={10} />
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                      {message.source ? (
                        <div className="ml-9 mt-1.5 text-[10px] font-medium uppercase tracking-wider opacity-30">
                          {message.source === "gemini" ? "Gemini 即時生成" : "南大招生知識庫"}
                        </div>
                      ) : null}
                    </div>
                  ))}

                  {loading && messages[messages.length - 1]?.role !== "assistant" ? (
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 grid h-7 w-7 flex-none place-items-center rounded-full bg-[#173b34] text-[#F4C95D]">
                        <Sparkles size={13} />
                      </span>
                      <div className="chat-bubble flex items-center gap-2">
                        <span className="typing-dots">
                          <span />
                          <span />
                          <span />
                        </span>
                        正在翻閱南大招生資料…
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="border-t border-[#173b34]/8 bg-white/45 p-3">
                  <div className="mb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
                    {quickPrompts.slice(0, 3).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="chip whitespace-nowrap transition hover:bg-[#173b34]/10"
                        onClick={() => void sendMessage(prompt)}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-end gap-2">
                    <textarea
                      ref={inputRef}
                      className="chat-input max-h-28"
                      rows={1}
                      value={input}
                      placeholder="問課程、出路、備審，或請學長姐推薦學系…"
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          void sendMessage();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn-primary !h-11 !min-h-11 !w-11 !rounded-xl !px-0"
                      onClick={() => void sendMessage()}
                      disabled={!input.trim() || loading}
                      aria-label="送出訊息"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
                {!showResult ? (
                  <div className="mx-auto max-w-[560px]">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="eyebrow">
                          <Compass size={11} />
                          Aptitude Trial
                        </div>
                        <h3 className="mt-1 text-[18px] font-black">轉職神殿</h3>
                        <p className="mt-0.5 text-[12px] opacity-45">
                          5 道情境題，找出最適合你的南大學系。
                        </p>
                      </div>
                      <div className="flex h-14 w-14 flex-none flex-col items-center justify-center rounded-full border border-[#9B72DE]/25 bg-[#F0E7FF] text-[#6941B0]">
                        <span className="font-display text-[17px] font-black leading-none">
                          {questionIndex + 1}
                        </span>
                        <span className="mt-0.5 text-[10px] font-bold opacity-50">/ 5</span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-1">
                      {APTITUDE_QUESTIONS.map((_, index) => (
                        <span
                          key={index}
                          className={`h-1 flex-1 rounded-full transition ${
                            index < questionIndex
                              ? "bg-[#9B72DE]"
                              : index === questionIndex
                                ? "bg-[#9B72DE]/45"
                                : "bg-[#173b34]/8"
                          }`}
                        />
                      ))}
                    </div>

                    <div className="mt-6">
                      <h4 className="text-[16px] font-black leading-snug">
                        {APTITUDE_QUESTIONS[questionIndex].prompt}
                      </h4>
                      <p className="mt-1 text-[11px] opacity-40">
                        {APTITUDE_QUESTIONS[questionIndex].hint}
                      </p>
                      <div className="mt-3 space-y-2">
                        {APTITUDE_QUESTIONS[questionIndex].options.map((option, index) => (
                          <button
                            key={option.label}
                            type="button"
                            className={`quiz-option ${selectedOption === index ? "selected" : ""}`}
                            onClick={() => chooseOption(index)}
                          >
                            <span className="grid h-7 w-7 flex-none place-items-center rounded-lg bg-[#173b34]/6 text-[14px]">
                              {option.emoji}
                            </span>
                            <span className="flex-1 text-[12px] font-bold leading-relaxed">
                              {option.label}
                            </span>
                            <span
                              className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full border ${
                                selectedOption === index
                                  ? "border-[#173b34] bg-[#173b34] text-white"
                                  : "border-[#173b34]/15"
                              }`}
                            >
                              {selectedOption === index ? <Check size={11} /> : null}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text-[11px] opacity-35">
                        {questionIndex === 4 ? "完成後將顯示最適合的 3 個學系" : "選好後按下一題"}
                      </span>
                      <button
                        type="button"
                        className="btn-primary !min-h-10 !px-5"
                        onClick={nextQuestion}
                        disabled={selectedOption === null}
                      >
                        {questionIndex === 4 ? "查看轉職結果" : "下一題"}
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-[620px]">
                    <div className="text-center">
                      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#F0E7FF] text-[#6941B0]">
                        <Sparkles size={28} />
                      </div>
                      <div className="eyebrow mt-3 justify-center text-[#6941B0]">Your Guild Path</div>
                      <h3 className="mt-1 text-[22px] font-black">神殿為你指向這三座系館</h3>
                      <p className="mt-1 text-[12px] opacity-45">
                        這不是命運的終點，而是下一趟探索的起點。
                      </p>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      {results.map((department, index) => {
                        const college = COLLEGES.find((item) => item.id === department.collegeId);
                        const isFavorite = favorites.includes(department.id);
                        return (
                          <div
                            key={department.id}
                            className="flex flex-col gap-3 rounded-2xl border border-[#173b34]/10 bg-white/55 p-3.5 sm:flex-row sm:items-center"
                          >
                            <div
                              className="grid h-11 w-11 flex-none place-items-center rounded-xl font-display text-[17px] font-black text-white"
                              style={{ background: college?.color }}
                            >
                              {index + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[13px] font-black">{department.name}</span>
                                <span className="chip !py-0.5 !text-[10px]">{college?.name}</span>
                                <span className="chip green !py-0.5 !text-[10px]">
                                  契合度 {department.match}%
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed opacity-55">
                                {department.summary}
                              </p>
                            </div>
                            <div className="flex flex-none gap-1.5">
                              <button
                                type="button"
                                className={`btn-secondary !min-h-8 !px-2.5 text-[11px] ${
                                  isFavorite ? "!border-[#2E7D6E] !text-[#2E7D6E]" : ""
                                }`}
                                onClick={() => toggleFavorite(department.id)}
                              >
                                {isFavorite ? <Check size={11} /> : <BookOpen size={11} />}
                                {isFavorite ? "已收藏" : "收藏"}
                              </button>
                              <button
                                type="button"
                                className="btn-primary !min-h-8 !px-3 text-[11px]"
                                onClick={() => travelToDepartment(department.id)}
                              >
                                <MapPin size={11} />
                                前往
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-2">
                      <button type="button" className="btn-secondary" onClick={resetQuiz}>
                        <RotateCcw size={13} />
                        再測一次
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          setShowResult(false);
                          setTab("chat");
                        }}
                      >
                        和學長姐聊聊結果
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function GraduationCapIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m3 9 9-5 9 5-9 5-9-5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M7 11v4c3 2 7 2 10 0v-4" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
