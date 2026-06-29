import { NextRequest, NextResponse } from "next/server";
import { addDoc, collection, serverTimestamp, updateDoc } from "firebase/firestore";
import { createCaseId, saveLocalCase } from "@/lib/caseStore";
import { getDb, hasFirebaseConfig } from "@/lib/firebase";
import { generateDevAiFallback } from "@/lib/devAiFallback";
import { generateAiResult } from "@/lib/openrouter";
import type { CaseMode } from "@/types/case";

export const runtime = "nodejs";
const isProduction = process.env.NODE_ENV === "production";

type AnalyzeBody = {
  mode?: CaseMode;
  inputData?: Record<string, unknown>;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AnalyzeBody;
    const mode = body.mode;
    const inputData = body.inputData;

    if (mode !== "solo" && mode !== "duo") {
      return NextResponse.json({ error: "분석 모드가 올바르지 않습니다." }, { status: 400 });
    }

    if (!inputData || typeof inputData !== "object") {
      return NextResponse.json({ error: "입력값이 비어 있습니다." }, { status: 400 });
    }

    try {
      let aiResult;

      try {
        aiResult = await generateAiResult(mode, inputData);
      } catch (error) {
        console.error("AI analysis generation failed:", {
          mode,
          error,
        });

        if (isProduction) {
          return NextResponse.json({ error: "분석 요청에 실패했어요. 입력 내용을 확인한 뒤 다시 시도해주세요." }, { status: 502 });
        }

        aiResult = generateDevAiFallback(mode, inputData);
      }

      if (hasFirebaseConfig()) {
        try {
          const db = getDb();
          const docRef = await addDoc(collection(db, "cases"), {
            mode,
            status: "completed",
            inputData,
            aiResult,
            createdAt: serverTimestamp(),
            completedAt: serverTimestamp(),
          });

          await updateDoc(docRef, { id: docRef.id });

          return NextResponse.json({ id: docRef.id, aiResult });
        } catch (error) {
          console.error("Firestore save failed:", error);
          if (isProduction) {
            return NextResponse.json({ error: "분석 결과 저장에 실패했어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
          }
        }
      }

      const id = createCaseId();
      saveLocalCase({
        id,
        mode,
        status: "completed",
        inputData,
        aiResult,
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      });

      return NextResponse.json({
        id,
        aiResult,
        storage: "local-dev",
      });
    } catch (error) {
      console.error("Analyze save failed:", error);
      return NextResponse.json({ error: "분석 처리 중 오류가 발생했습니다." }, { status: 500 });
    }
  } catch (error) {
    console.error("Analyze route failed:", error);
    return NextResponse.json({ error: "분석 처리 중 오류가 발생했습니다." }, { status: 500 });
  }
}
