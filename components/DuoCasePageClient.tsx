"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Copy, Loader2 } from "lucide-react";
import { DuoCounterpartForm, ParticipantNameGate } from "@/components/ConflictForm";
import { BrandHeader } from "@/components/BrandHeader";
import { ResultPageClient } from "@/components/ResultPageClient";
import { apiFetch } from "@/lib/apiClient";
import type { ConflictCase } from "@/types/case";

export function DuoCasePageClient({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const [caseData, setCaseData] = useState<ConflictCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [participantName, setParticipantName] = useState("");

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/duo/${id}`;
  }, [id]);
  const isCreatorView = searchParams.get("created") === "1";

  const refreshCase = useCallback(async () => {
    try {
      setError("");
      const data = await apiFetch<ConflictCase>(`/api/cases/${id}`, {
        cache: "no-store",
        context: "duo case refresh",
        userMessage: "공유 링크 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.",
      });

      setCaseData(data as ConflictCase);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "공유 링크 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    async function loadCase() {
      try {
        const data = await apiFetch<ConflictCase>(`/api/cases/${id}`, {
          cache: "no-store",
          context: "duo case initial load",
          userMessage: "공유 링크 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.",
        });

        setCaseData(data as ConflictCase);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "공유 링크 정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      } finally {
        setIsLoading(false);
      }
    }

    loadCase();
  }, [id]);

  useEffect(() => {
    if (!isCreatorView || caseData?.status !== "awaiting_counterpart") {
      return;
    }

    const timer = window.setInterval(() => {
      refreshCase();
    }, 5000);

    return () => window.clearInterval(timer);
  }, [caseData?.status, isCreatorView, refreshCase]);

  async function copyLink() {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Duo share link copy failed:", { shareUrl, error });
      setCopied(false);
    }
  }

  if (isLoading) {
    return (
      <Shell>
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 rounded-lg border border-line bg-card p-8 text-center shadow-soft">
          <Loader2 className="animate-spin text-coral" size={34} />
          <p className="font-bold">공유 링크를 확인하는 중...</p>
        </div>
      </Shell>
    );
  }

  if (error || !caseData) {
    return (
      <Shell>
        <div className="rounded-lg border border-warningText/20 bg-warning p-5 text-warningText">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle size={20} />
            공유 링크를 불러오지 못했어요
          </div>
          <p className="mt-2 text-sm leading-6">{error}</p>
          <Link href="/duo" className="mt-5 inline-flex rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white">
            새 링크 만들기
          </Link>
        </div>
      </Shell>
    );
  }

  if (caseData.status === "completed" && caseData.aiResult) {
    return <ResultPageClient id={id} />;
  }

  if (!isCreatorView && !participantName) {
    return (
        <ParticipantNameGate
          title="이름이나 닉네임을 알려주세요"
          description="편한 이름으로 적어주세요. 결과에서 입장을 구분하는 데만 사용돼요."
          submitLabel="내 입장 작성하기"
          onSubmit={setParticipantName}
        />
    );
  }

  return (
    <Shell>
      {isCreatorView ? (
        <>
          <section className="mb-4 rounded-lg border border-line bg-card p-5 shadow-soft">
            <p className="text-sm font-bold text-coral">작성 완료</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-normal text-ink">이 링크를 보내주세요</h1>
            <p className="mt-3 text-sm leading-6 text-bluegray">
              링크를 받은 사람이 자기 입장을 작성하면, 이 같은 링크에서 CB쌤의 정리 결과가 표시됩니다.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <input
                readOnly
                value={shareUrl}
                className="min-h-12 rounded-lg border border-line bg-paper px-3 text-sm font-semibold text-bluegray outline-none"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? "복사됨" : "링크 복사"}
              </button>
            </div>
          </section>

          <section className="rounded-lg border border-mintStrong/20 bg-mint p-4">
            <p className="text-sm font-bold leading-6 text-ink">
              이 화면을 열어두면 링크 받은 사람이 작성 완료했을 때 결과가 자동으로 표시돼요.
            </p>
          </section>
        </>
      ) : (
        <>
          <section className="mb-4 rounded-lg border border-line bg-card p-5 shadow-soft">
            <p className="text-sm font-bold text-coral">함께 시비 가리기</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-normal text-ink">내 입장을 작성해주세요</h1>
            <p className="mt-3 text-sm leading-6 text-bluegray">
              작성이 끝나면 CB쌤이 두 입장을 함께 보고 같은 링크에서 결과를 보여줍니다.
            </p>
          </section>

          <DuoCounterpartForm id={id} participantName={participantName} onCompleted={refreshCase} />
        </>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-8">
      <BrandHeader subtitle="함께 시비 가리기 공유 링크" />
      {children}
    </main>
  );
}
