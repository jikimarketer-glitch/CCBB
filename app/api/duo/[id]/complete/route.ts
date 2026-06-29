import { NextRequest, NextResponse } from "next/server";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { getLocalCase, saveLocalCase, updateLocalCase } from "@/lib/caseStore";
import { generateDevAiFallback } from "@/lib/devAiFallback";
import { getDb, hasFirebaseConfig } from "@/lib/firebase";
import { normalizeParticipantName } from "@/lib/koreanParticles";
import { generateAiResult } from "@/lib/openrouter";
import type { ConflictCase } from "@/types/case";

export const runtime = "nodejs";
const isProduction = process.env.NODE_ENV === "production";

type DuoCompleteBody = {
  inputData?: Record<string, unknown>;
  participantName?: string;
};

const requiredCounterpartKeys = ["bPosition", "bWordsActions", "bBeforeMood", "bAfterMood"];

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = (await request.json()) as DuoCompleteBody;
    const counterpartData = body.inputData;
    const participantName = normalizeParticipantName(body.participantName || "");

    if (!counterpartData || typeof counterpartData !== "object") {
      return NextResponse.json({ error: "입력값이 비어 있습니다." }, { status: 400 });
    }

    if (!participantName) {
      return NextResponse.json({ error: "이름이나 닉네임을 입력해주세요." }, { status: 400 });
    }

    const missing = requiredCounterpartKeys.some((key) => !String(counterpartData[key] || "").trim());
    if (missing) {
      return NextResponse.json({ error: "필수 입력을 조금만 더 채워주세요." }, { status: 400 });
    }

    let currentCase: ConflictCase | null = null;

    if (hasFirebaseConfig()) {
      try {
        const snapshot = await getDoc(doc(getDb(), "cases", id));
        if (snapshot.exists()) {
          currentCase = { id: snapshot.id, ...snapshot.data() } as ConflictCase;
        }
      } catch (error) {
        console.error("Firestore duo read failed:", error);
        if (isProduction) {
          return NextResponse.json({ error: "공유 링크 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
        }
      }
    }

    currentCase = currentCase ?? getLocalCase(id);

    if (!currentCase || currentCase.mode !== "duo") {
      return NextResponse.json({ error: "공유 링크를 찾지 못했습니다." }, { status: 404 });
    }

    if (currentCase.status === "completed" && currentCase.aiResult) {
      return NextResponse.json({ id, aiResult: currentCase.aiResult, alreadyCompleted: true });
    }

    const inputData = {
      ...currentCase.inputData,
      ...counterpartData,
      bName: participantName,
      participants: {
        a: currentCase.participants?.a?.name,
        b: participantName,
      },
    };

    let aiResult;
    try {
      aiResult = await generateAiResult("duo", inputData);
    } catch (error) {
      console.error("Duo AI analysis generation failed:", {
        id,
        error,
      });
      if (isProduction) {
        return NextResponse.json({ error: "분석 요청에 실패했어요. 입력 내용을 확인한 뒤 다시 시도해주세요." }, { status: 502 });
      }

      aiResult = generateDevAiFallback("duo", inputData);
    }

    if (hasFirebaseConfig()) {
      try {
        await updateDoc(doc(getDb(), "cases", id), {
          status: "completed",
          participants: {
            ...(currentCase.participants || {}),
            b: {
              name: participantName,
            },
          },
          inputData,
          aiResult,
          completedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Firestore duo complete failed:", error);
        if (isProduction) {
          return NextResponse.json({ error: "분석 결과 저장에 실패했어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
        }

        const fallbackUpdates = {
          status: "completed",
          participants: {
            ...(currentCase.participants || {}),
            b: {
              name: participantName,
            },
          },
          inputData,
          aiResult,
          completedAt: new Date().toISOString(),
        } as const;

        const updated = updateLocalCase(id, fallbackUpdates);
        if (!updated) {
          saveLocalCase({
            ...currentCase,
            ...fallbackUpdates,
          });
        }
      }
    } else {
      updateLocalCase(id, {
        status: "completed",
        participants: {
          ...(currentCase.participants || {}),
          b: {
            name: participantName,
          },
        },
        inputData,
        aiResult,
        completedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ id, aiResult });
  } catch (error) {
    console.error("Duo complete route failed:", error);
    return NextResponse.json({ error: "입력 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
