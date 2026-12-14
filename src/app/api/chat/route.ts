import { NextResponse } from "next/server";
import {
  ALL_DEPARTMENTS,
  ZONE_BY_ID,
  answerWithKnowledgeBase,
  buildGeminiSystemPrompt,
  matchDepartmentIds,
} from "@/lib/knowledge";

export const runtime = "nodejs";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface RequestBody {
  message?: string;
  history?: ChatMessage[];
  context?: {
    zone?: string;
    collegeId?: string;
    departmentId?: string;
  };
}

function extractRecommendations(text: string, fallback: string[]) {
  const mentioned = ALL_DEPARTMENTS.filter((department) => text.includes(department.name)).map(
    (department) => department.id,
  );
  return [...new Set([...mentioned, ...fallback])].slice(0, 3);
}

function sse(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

async function* chunkText(text: string, size = 18) {
  for (let i = 0; i < text.length; i += size) {
    yield text.slice(i, i + size);
    await new Promise((resolve) => setTimeout(resolve, 18));
  }
}

export async function POST(request: Request) {
  let message = "";
  let history: ChatMessage[] = [];
  let context: RequestBody["context"];

  try {
    const body = (await request.json()) as RequestBody;
    message = body.message?.trim() ?? "";
    history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    context = body.context;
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
  const wantsStream = request.headers.get("accept")?.includes("text/event-stream") || new URL(request.url).searchParams.get("stream") === "1";

  const contextLine = (() => {
    const parts: string[] = [];
    if (context?.zone && ZONE_BY_ID[context.zone as keyof typeof ZONE_BY_ID]) {
      parts.push(`玩家目前所在分區：${ZONE_BY_ID[context.zone as keyof typeof ZONE_BY_ID].name}`);
    }
    if (context?.collegeId) {
      const c = ALL_DEPARTMENTS.find((d) => d.collegeId === context.collegeId);
      if (c) parts.push(`玩家正在查看的學院代碼：${context.collegeId}`);
    }
    if (context?.departmentId) {
      const d = ALL_DEPARTMENTS.find((x) => x.id === context.departmentId);
      if (d) parts.push(`玩家感興趣的系所：${d.name}`);
    }
    return parts.length ? `\n\n[目前場景]\n${parts.join("\n")}\n請在合適時自然地結合這個場景給建議，但不要硬提。` : "";
  })();

  const buildLocal = () => ({
    reply: localAnswer.reply,
    recommended: localAnswer.recommended,
    source: "knowledge-base" as const,
  });

  const streamResponse = async (payload: { reply: string; recommended: string[]; source: "gemini" | "knowledge-base"; notice?: string }) => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of chunkText(payload.reply)) {
            controller.enqueue(encoder.encode(sse({ type: "delta", text: chunk })));
          }
          controller.enqueue(
            encoder.encode(
              sse({ type: "done", recommended: payload.recommended, source: payload.source, notice: payload.notice }),
            ),
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } finally {
          controller.close();
        }
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  };

  // No key: local answer (stream or json).
  if (!apiKey) {
    const payload = buildLocal();
    if (wantsStream) return streamResponse(payload);
    return NextResponse.json(payload);
  }

  try {
    const contents = [
      ...history
        .filter((item) => item.content?.trim())
        .map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          parts: [{ text: item.content.slice(0, 700) }],
        })),
      { role: "user", parts: [{ text: message + contextLine }] },
    ];

    if (wantsStream) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(25_000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: buildGeminiSystemPrompt() }] },
            contents,
            generationConfig: { temperature: 0.75, maxOutputTokens: 700, topP: 0.9 },
          }),
        },
      );

      if (!response.ok || !response.body) {
        throw new Error(`Gemini stream responded with ${response.status}`);
      }

      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      let fullText = "";
      const upstream = response.body;
      const stream = new ReadableStream({
        async start(controller) {
          const reader = upstream.getReader();
          let buffer = "";
          try {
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
                  const parsed = JSON.parse(data) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
                  const delta = parsed.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
                  if (delta) {
                    fullText += delta;
                    controller.enqueue(encoder.encode(sse({ type: "delta", text: delta })));
                  }
                } catch {
                  // ignore malformed chunk
                }
              }
            }
            const recommended = extractRecommendations(fullText, localAnswer.recommended);
            controller.enqueue(encoder.encode(sse({ type: "done", recommended, source: "gemini" })));
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          } catch (error) {
            if (!fullText) {
              const fallback = buildLocal();
              for await (const chunk of chunkText(fallback.reply)) {
                controller.enqueue(encoder.encode(sse({ type: "delta", text: chunk })));
              }
              controller.enqueue(
                encoder.encode(sse({ type: "done", recommended: fallback.recommended, source: "knowledge-base", notice: "AI 連線忙碌中，已使用南大知識庫回覆。" })),
              );
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            } else {
              controller.enqueue(encoder.encode(sse({ type: "done", recommended: extractRecommendations(fullText, localAnswer.recommended), source: "gemini" })));
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            }
          } finally {
            reader.releaseLock();
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }

    // Non-stream JSON
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(18_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildGeminiSystemPrompt() }] },
          contents,
          generationConfig: { temperature: 0.75, maxOutputTokens: 700, topP: 0.9 },
        }),
      },
    );

    if (!response.ok) throw new Error(`Gemini responded with ${response.status}`);

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (!text) throw new Error("Gemini returned an empty response");

    return NextResponse.json({
      reply: text,
      recommended: extractRecommendations(text, localAnswer.recommended),
      source: "gemini",
    });
  } catch (error) {
    console.warn("Gemini API unavailable, using local knowledge base:", error);
    const fallback = { ...buildLocal(), notice: "AI 連線忙碌中，已使用南大知識庫回覆。" };
    if (wantsStream) return streamResponse(fallback);
    return NextResponse.json(fallback);
  }
}
