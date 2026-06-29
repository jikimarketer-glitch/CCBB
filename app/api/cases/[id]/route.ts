import { NextResponse } from "next/server";
import { doc, getDoc } from "firebase/firestore";
import { getLocalCase } from "@/lib/caseStore";
import { getDb, hasFirebaseConfig } from "@/lib/firebase";
import type { ConflictCase } from "@/types/case";

export const runtime = "nodejs";
const isProduction = process.env.NODE_ENV === "production";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  if (hasFirebaseConfig()) {
    try {
      const snapshot = await getDoc(doc(getDb(), "cases", id));

      if (snapshot.exists()) {
        return NextResponse.json({ id: snapshot.id, ...snapshot.data() } as ConflictCase);
      }
    } catch (error) {
      console.error("Firestore read failed:", error);
      if (isProduction) {
        return NextResponse.json({ error: "결과를 불러오지 못했어요. 잠시 후 다시 시도해주세요." }, { status: 500 });
      }
    }
  }

  const localCase = getLocalCase(id);
  if (localCase) {
    return NextResponse.json(localCase);
  }

  return NextResponse.json({ error: "결과를 찾지 못했습니다." }, { status: 404 });
}
