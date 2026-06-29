import { NextRequest, NextResponse } from "next/server";
import { addDoc, collection, serverTimestamp, updateDoc } from "firebase/firestore";
import { createCaseId, saveLocalCase } from "@/lib/caseStore";
import { getDb, hasFirebaseConfig } from "@/lib/firebase";
import { normalizeParticipantName } from "@/lib/koreanParticles";
import type { ConflictCase } from "@/types/case";

export const runtime = "nodejs";
const isProduction = process.env.NODE_ENV === "production";

type DuoStartBody = {
  inputData?: Record<string, unknown>;
  participantName?: string;
};

const requiredStartKeys = ["incident", "aPosition", "aWordsActions", "aBeforeMood", "aAfterMood"];

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DuoStartBody;
    const inputData = body.inputData;
    const participantName = normalizeParticipantName(body.participantName || "");

    if (!inputData || typeof inputData !== "object") {
      return NextResponse.json({ error: "입력값이 비어 있습니다." }, { status: 400 });
    }

    if (!participantName) {
      return NextResponse.json({ error: "이름이나 닉네임을 입력해주세요." }, { status: 400 });
    }

    const missing = requiredStartKeys.some((key) => !String(inputData[key] || "").trim());
    if (missing) {
      return NextResponse.json({ error: "필수 입력을 조금만 더 채워주세요." }, { status: 400 });
    }

    if (hasFirebaseConfig()) {
      try {
        const docRef = await addDoc(collection(getDb(), "cases"), {
          mode: "duo",
          status: "awaiting_counterpart",
          participants: {
            a: {
              name: participantName,
            },
          },
          inputData: {
            ...inputData,
            aName: participantName,
          },
          createdAt: serverTimestamp(),
        });

        await updateDoc(docRef, { id: docRef.id });

        return NextResponse.json({ id: docRef.id });
      } catch (error) {
        console.error("Firestore duo start failed:", error);
        if (isProduction) {
          return NextResponse.json({ error: "공유 링크 생성에 실패했어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
        }
      }
    }

    const id = createCaseId();
    const caseData: ConflictCase = {
      id,
      mode: "duo",
      status: "awaiting_counterpart",
      participants: {
        a: {
          name: participantName,
        },
      },
      inputData: {
        ...inputData,
        aName: participantName,
      },
      createdAt: new Date().toISOString(),
    };

    saveLocalCase(caseData);

    return NextResponse.json({ id, storage: "local-dev" });
  } catch (error) {
    console.error("Duo start route failed:", error);
    return NextResponse.json({ error: "공유 링크 생성 중 오류가 발생했습니다." }, { status: 500 });
  }
}
