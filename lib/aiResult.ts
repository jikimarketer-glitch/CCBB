import type { CaseMode, DuoResult, SoloResult } from "@/types/case";

export function extractJsonObject(content: string) {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fenced?.[1]?.trim() || trimmed;
  const first = raw.indexOf("{");
  const last = raw.lastIndexOf("}");

  if (first === -1 || last === -1 || last <= first) {
    throw new Error("AI 응답에서 JSON 객체를 찾지 못했습니다.");
  }

  return JSON.parse(raw.slice(first, last + 1));
}

function clampPercent(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function clampTemperature(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 50;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function stringArray(value: unknown, fallbackLength = 2) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean).slice(0, 5);
  }
  return Array.from({ length: fallbackLength }, () => "");
}

function text(value: unknown) {
  return String(value || "").trim();
}

export function normalizeAiResult(mode: CaseMode, raw: Record<string, unknown>): SoloResult | DuoResult {
  if (mode === "solo") {
    const faultRatio = raw.faultRatio as Record<string, unknown> | undefined;
    return {
      mode: "solo",
      fightType: stringArray(raw.fightType),
      oneLineSummary: text(raw.oneLineSummary),
      comprehensiveAdvice: text(raw.comprehensiveAdvice),
      faultRatio: {
        me: clampPercent(faultRatio?.me),
        other: clampPercent(faultRatio?.other),
      },
      fightTemperature: clampTemperature(raw.fightTemperature),
      whyEscalated: text(raw.whyEscalated),
      myResponsibility: text(raw.myResponsibility),
      otherResponsibility: text(raw.otherResponsibility),
      misunderstandingPoint: text(raw.misunderstandingPoint),
      avoidSaying: stringArray(raw.avoidSaying, 3),
      messageSuggestions: {
        soft: text((raw.messageSuggestions as Record<string, unknown> | undefined)?.soft),
        short: text((raw.messageSuggestions as Record<string, unknown> | undefined)?.short),
        firm: text((raw.messageSuggestions as Record<string, unknown> | undefined)?.firm),
      },
    };
  }

  const faultRatio = raw.faultRatio as Record<string, unknown> | undefined;
  const misunderstandings = raw.misunderstandings as Record<string, unknown> | undefined;

  return {
    mode: "duo",
    fightType: stringArray(raw.fightType),
    coreSummary: text(raw.coreSummary),
    comprehensiveAdvice: text(raw.comprehensiveAdvice),
    aFelt: text(raw.aFelt),
    bFelt: text(raw.bFelt),
    misunderstandings: {
      aMisunderstood: text(misunderstandings?.aMisunderstood),
      bMisunderstood: text(misunderstandings?.bMisunderstood),
    },
    faultRatio: {
      a: clampPercent(faultRatio?.a),
      b: clampPercent(faultRatio?.b),
    },
    fightTemperature: clampTemperature(raw.fightTemperature),
    aShouldAdmit: text(raw.aShouldAdmit),
    bShouldAdmit: text(raw.bShouldAdmit),
    togetherMessage: text(raw.togetherMessage),
    avoidSaying: stringArray(raw.avoidSaying, 3),
  };
}
