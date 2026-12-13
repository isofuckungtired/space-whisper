import { NextResponse } from "next/server";
import {
  ALL_DEPARTMENTS,
  answerWithKnowledgeBase,
  buildGeminiSystemPrompt,
  matchDepartmentIds,
} from "@/lib/knowledge";

export const runtime = "nodejs";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function extractRecommendations(text: string, fallback: string[]) {
  const mentioned = ALL_DEPARTMENTS.filter((department) => text.includes(department.name)).map(
    (department) => department.id,
  );
  return [...new Set([...mentioned, ...fallback])].slice(0, 3);
}

export async function POST(request: Request) {
  let message = "";
  let history: ChatMessage[] = [];

  try {
    const body = (await request.json()) as { message?: string; history?: ChatMessage[] };
    message = body.message?.trim() ?? "";
    history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  } catch {
    return NextResponse.json({ error: "請提供有效的訊息。" }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ error: "訊息不能是空白。" }, { status: 400 });
  }

  if (message.length > 600) {
    message = message.slice(0, 600);
  }

  const localAnswer = answerWithKnowledgeBase(message);
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";

  if (!apiKey) {
    return NextResponse.json(localAnswer);
  }

  try {
    const contents = [
      ...history
        .filter((item) => item.content?.trim())
        .map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.content.slice(0, 600) }],
        })),
      { role: "user", parts: [{ text: message }] },
    ];

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(18_000),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildGeminiSystemPrompt() }],
          },
          contents,
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 700,
            topP: 0.9,
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`Gemini responded with ${response.status}`);
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();

    if (!text) throw new Error("Gemini returned an empty response");

    return NextResponse.json({
      reply: text,
      recommended: extractRecommendations(text, localAnswer.recommended),
      source: "gemini",
    });
  } catch (error) {
    console.warn("Gemini API unavailable, using local knowledge base:", error);
    return NextResponse.json({ ...localAnswer, notice: "AI 連線忙碌中，已使用南大知識庫回覆。" });
  }
}
