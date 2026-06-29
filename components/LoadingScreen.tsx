"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandHeader } from "@/components/BrandHeader";

export const analysisLoadingMessages = [
  "CB쌤이 시비를 정리하는 중...",
  "서로의 입장을 차분히 비교하는 중...",
  "싸움이 커진 지점을 찾는 중...",
  "오해 지점을 분석하는 중...",
  "시비 포인트를 계산하는 중...",
  "피해야 할 말을 정리하는 중...",
  "보낼 말을 다듬는 중...",
];

export function LoadingScreen({
  messages = analysisLoadingMessages,
  description = "입력창은 잠시 접어두고, CB쌤이 두 입장을 차분히 정리하고 있어요.",
}: {
  messages?: string[];
  description?: string;
}) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % messages.length);
    }, 1700);

    return () => window.clearInterval(timer);
  }, [messages.length]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-6 sm:px-8">
      <BrandHeader />

      <section className="flex flex-1 items-center justify-center">
        <div className="w-full rounded-lg border border-line bg-card p-8 text-center shadow-soft">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-mint">
            <Loader2 className="animate-spin text-ink" size={32} />
          </div>
          <p className="mt-6 text-xl font-extrabold leading-8 text-ink">{messages[messageIndex]}</p>
          <p className="mt-3 text-sm font-medium leading-6 text-bluegray">{description}</p>
        </div>
      </section>
    </main>
  );
}
