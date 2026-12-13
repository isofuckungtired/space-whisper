"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Award, Check, Clock3, RotateCcw, Sparkles, Trophy, X } from "lucide-react";
import { COLLEGES } from "@/lib/knowledge";
import { useGameStore } from "@/store/useGameStore";

type TrialStatus = "ready" | "playing" | "finished";

export default function TrialGame() {
  const activePanel = useGameStore((state) => state.activePanel);
  const trialCollegeId = useGameStore((state) => state.trialCollegeId);
  const closePanel = useGameStore((state) => state.closePanel);
  const awardBadge = useGameStore((state) => state.awardBadge);
  const badges = useGameStore((state) => state.badges);
  const openCollege = useGameStore((state) => state.openCollege);

  const [status, setStatus] = useState<TrialStatus>("ready");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const awardedRef = useRef(false);

  const college = COLLEGES.find((item) => item.id === trialCollegeId);
  const question = college?.trial.questions[questionIndex];
  const questions = college?.trial.questions ?? [];

  useEffect(() => {
    setStatus("ready");
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setTimeLeft(30);
    setUsedSeconds(0);
    awardedRef.current = false;
  }, [trialCollegeId, activePanel]);

  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status === "playing" && timeLeft === 0) {
      setUsedSeconds(30);
      setStatus("finished");
    }
  }, [status, timeLeft]);

  useEffect(() => {
    if (status === "finished" && score >= 2 && college && !awardedRef.current) {
      awardedRef.current = true;
      awardBadge(college.id);
    }
  }, [status, score, college, awardBadge]);

  if (activePanel !== "trial" || !college) return null;

  const startTrial = () => {
    setStatus("playing");
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setTimeLeft(30);
    setUsedSeconds(0);
    awardedRef.current = false;
  };

  const chooseAnswer = (optionIndex: number) => {
    if (selected !== null || status !== "playing" || !question) return;
    setSelected(optionIndex);
    if (optionIndex === question.answer) {
      setScore((value) => value + 1);
    }
  };

  const goNext = () => {
    if (selected === null) return;
    if (questionIndex >= questions.length - 1) {
      setUsedSeconds(30 - timeLeft);
      setStatus("finished");
      return;
    }
    setQuestionIndex((value) => value + 1);
    setSelected(null);
  };

  const passed = score >= 2;
  const alreadyHadBadge = badges.includes(college.id);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && closePanel()}
    >
      <div className="modal-shell narrow" role="dialog" aria-modal="true" aria-labelledby="trial-title">
        <div className="modal-header">
          <div className="flex items-center gap-3">
            <span
              className="grid h-11 w-11 flex-none place-items-center rounded-2xl text-[22px] text-white"
              style={{ background: college.color }}
            >
              {college.emoji}
            </span>
            <div>
              <div className="eyebrow">
                <Sparkles size={11} />
                College Trial · 30 sec
              </div>
              <h2 id="trial-title" className="mt-1 text-[19px] font-black tracking-tight">
                {college.trial.title}
              </h2>
            </div>
          </div>
          <button type="button" className="close-button" onClick={closePanel} aria-label="關閉">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {status === "ready" ? (
            <div className="mx-auto flex max-w-[500px] flex-col items-center py-5 text-center">
              <div
                className="relative grid h-28 w-28 place-items-center rounded-full text-[52px]"
                style={{ background: college.softColor }}
              >
                {college.emoji}
                <span
                  className="absolute -bottom-2 rounded-full px-3 py-1 text-[11px] font-black text-white"
                  style={{ background: college.color }}
                >
                  30 秒挑戰
                </span>
              </div>
              <h3 className="mt-5 text-[20px] font-black">{college.name}迷你試煉</h3>
              <p className="mt-2 max-w-sm text-[12px] leading-relaxed opacity-55">
                {college.trial.subtitle} 答對 2 題以上，即可獲得專屬學院徽章。
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                <span className="chip coral">3 道情境題</span>
                <span className="chip gold">30 秒倒數</span>
                <span className="chip green">學院徽章</span>
                {alreadyHadBadge ? <span className="chip blue">已解鎖 · 再挑戰</span> : null}
              </div>
              <button type="button" className="btn-primary mt-6 !min-h-11 !px-6" onClick={startTrial}>
                <Clock3 size={15} />
                開始計時
              </button>
              <button
                type="button"
                className="mt-3 text-[12px] font-semibold opacity-40 transition hover:opacity-70"
                onClick={closePanel}
              >
                先回島上晃晃
              </button>
            </div>
          ) : null}

          {status === "playing" && question ? (
            <div className="mx-auto max-w-[570px]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {questions.map((_, index) => (
                    <span
                      key={index}
                      className={`grid h-6 w-6 place-items-center rounded-full text-[11px] font-black ${
                        index < questionIndex
                          ? "bg-[#2E7D6E] text-white"
                          : index === questionIndex
                            ? "bg-[#173b34] text-white"
                            : "bg-[#173b34]/7 opacity-40"
                      }`}
                    >
                      {index < questionIndex ? <Check size={10} /> : index + 1}
                    </span>
                  ))}
                </div>
                <div
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[13px] font-black tabular-nums ${
                    timeLeft <= 10 ? "bg-[#FFE1DA] text-[#A73A28]" : "bg-[#173b34]/6"
                  }`}
                >
                  <Clock3 size={13} />
                  {timeLeft}s
                </div>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#173b34]/8">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-linear"
                  style={{
                    width: `${(timeLeft / 30) * 100}%`,
                    background: timeLeft <= 10 ? "#F2785C" : college.color,
                  }}
                />
              </div>

              <div className="mt-5">
                <div className="eyebrow">
                  Question {questionIndex + 1} / {questions.length}
                </div>
                <h3 className="mt-1.5 text-[15px] font-black leading-snug">{question.question}</h3>
                <div className="mt-3 space-y-2">
                  {question.options.map((option, index) => {
                    const isCorrect = index === question.answer;
                    const isSelected = selected === index;
                    const showState = selected !== null;
                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={selected !== null}
                        className={`quiz-option ${isSelected ? "selected" : ""} ${
                          showState && isCorrect
                            ? "!border-[#4FA477] !bg-[#E5F6ED]"
                            : showState && isSelected && !isCorrect
                              ? "!border-[#F2785C] !bg-[#FFF0EC]"
                              : ""
                        }`}
                        onClick={() => chooseAnswer(index)}
                      >
                        <span className="quiz-letter">{String.fromCharCode(65 + index)}</span>
                        <span className="flex-1 text-[12px] font-semibold leading-relaxed">{option}</span>
                        {showState && isCorrect ? (
                          <span className="mt-0.5 text-[#2E7D6E]">
                            <Check size={14} />
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selected !== null ? (
                <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-[#173b34] p-3.5 text-[#fff8ea] sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <div className="text-[11px] font-black tracking-wider text-[#F4C95D]">
                      {selected === question.answer ? "答對了！" : "沒關係，記住這個線索"}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/55">
                      {question.explain}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn-primary flex-none !min-h-8 !bg-[#F4C95D] !px-3.5 text-[11px] !text-[#173b34]"
                    onClick={goNext}
                  >
                    {questionIndex === questions.length - 1 ? "查看成績" : "下一題"}
                    <ArrowRight size={12} />
                  </button>
                </div>
              ) : (
                <p className="mt-3 text-center text-[11px] font-medium opacity-30">
                  選一個最接近的答案，計時不會暫停喔
                </p>
              )}
            </div>
          ) : null}

          {status === "finished" ? (
            <div className="mx-auto flex max-w-[500px] flex-col items-center py-3 text-center">
              <div className="relative">
                <div
                  className={`grid h-24 w-24 place-items-center rounded-full text-[38px] ${
                    passed ? "shadow-[0_10px_30px_rgba(23,59,52,0.18)]" : "bg-[#173b34]/6 grayscale"
                  }`}
                  style={passed ? { background: college.softColor } : undefined}
                >
                  {passed ? college.emoji : "🌱"}
                </div>
                {passed ? (
                  <span className="absolute -right-2 -top-1 grid h-9 w-9 place-items-center rounded-full bg-[#F4C95D] text-[#173b34] shadow-md">
                    <Trophy size={17} />
                  </span>
                ) : null}
              </div>

              <div className="eyebrow mt-4 justify-center" style={{ color: college.color }}>
                {passed ? "Trial Cleared" : "Keep Exploring"}
              </div>
              <h3 className="mt-1 text-[23px] font-black">
                {passed ? "學院徽章解鎖！" : "再試一次就會更靠近"}
              </h3>
              <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed opacity-50">
                {passed
                  ? `你完成了「${college.trial.title}」，${college.name}徽章已放進背包。`
                  : "別擔心，這只是一場探索。看看解析，再挑戰一次吧！"}
              </p>

              <div className="mt-4 grid w-full max-w-xs grid-cols-3 gap-2">
                <div className="mini-stat">
                  <div className="mini-stat-value" style={{ color: college.color }}>
                    {score}
                  </div>
                  <div className="mt-1 text-[10px] font-semibold opacity-40">答對題數</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-value">{usedSeconds}s</div>
                  <div className="mt-1 text-[10px] font-semibold opacity-40">完成時間</div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-value">{passed ? "1" : "0"}</div>
                  <div className="mt-1 text-[10px] font-semibold opacity-40">獲得徽章</div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button type="button" className="btn-secondary" onClick={startTrial}>
                  <RotateCcw size={13} />
                  再挑戰一次
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => openCollege(college.id)}
                >
                  <Award size={13} />
                  看系所圖鑑
                </button>
                <button type="button" className="btn-primary" onClick={closePanel}>
                  回到島上
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
