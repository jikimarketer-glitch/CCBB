import { normalizeAiResult, extractJsonObject } from "@/lib/aiResult";
import { OPENROUTER_API_URL, OPENROUTER_MODEL, OPENROUTER_APP_TITLE } from "@/lib/config";
import { buildPrompt } from "@/lib/prompts";
import type { CaseMode } from "@/types/case";

export async function generateAiResult(mode: CaseMode, inputData: Record<string, unknown>) {
  if (!process.env.OPENROUTER_API_KEY) {
    console.error("OpenRouter API key is missing.");
    throw new Error("OPENROUTER_API_KEY가 설정되지 않았습니다.");
  }

  let aiResponse: Response;

  try {
    aiResponse = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": OPENROUTER_APP_TITLE,
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: buildPrompt(mode, inputData),
      }),
    });
  } catch (error) {
    console.error("OpenRouter network request failed:", {
      url: OPENROUTER_API_URL,
      model: OPENROUTER_MODEL,
      mode,
      error,
    });
    throw new Error("AI 서버 연결에 실패했습니다. 잠시 후 다시 시도해주세요.");
  }

  const aiPayload = await aiResponse.json().catch(() => null);

  if (!aiResponse.ok) {
    console.error("OpenRouter API returned an error:", {
      status: aiResponse.status,
      model: OPENROUTER_MODEL,
      responseBody: aiPayload,
    });
    throw new Error("AI 분석 요청에 실패했습니다. 모델명이나 API 키 설정을 확인해주세요.");
  }

  const content = aiPayload?.choices?.[0]?.message?.content;

  if (!content || typeof content !== "string") {
    throw new Error("AI 응답이 비어 있습니다.");
  }

  try {
    const rawResult = extractJsonObject(content);
    return normalizeAiResult(mode, rawResult);
  } catch (error) {
    console.error("AI JSON parse failed:", error, content);
    throw new Error("AI 응답 JSON을 해석하지 못했습니다. 다시 시도해주세요.");
  }
}
