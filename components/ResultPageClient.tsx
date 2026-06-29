"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { AlertCircle, Check, Copy, Download, Loader2, MessageCircle, RotateCcw, Scale, Share2 } from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { apiFetch } from "@/lib/apiClient";
import type { ConflictCase, DuoResult, SoloResult } from "@/types/case";

export function ResultPageClient({ id }: { id: string }) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [caseData, setCaseData] = useState<ConflictCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionStatus, setActionStatus] = useState("");

  useEffect(() => {
    async function loadCase() {
      try {
        const data = await apiFetch<ConflictCase>(`/api/cases/${id}`, {
          cache: "no-store",
          context: "result page load case",
          userMessage: "결과를 불러오지 못했어요. 잠시 후 다시 시도해주세요.",
        });

        setCaseData(data as ConflictCase);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "결과를 불러오지 못했어요. 잠시 후 다시 시도해주세요.");
      } finally {
        setIsLoading(false);
      }
    }

    loadCase();
  }, [id]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/result/${id}`;
  }, [id]);

  async function copyText(text: string, status: string) {
    try {
      await navigator.clipboard.writeText(text);
      setActionStatus(status);
      window.setTimeout(() => setActionStatus(""), 1800);
    } catch (error) {
      console.error("Clipboard copy failed:", { status, error });
      setActionStatus("복사에 실패했어요. 브라우저 권한을 확인해주세요.");
      window.setTimeout(() => setActionStatus(""), 2200);
    }
  }

  async function saveResultImage() {
    if (!reportRef.current || !caseData?.aiResult) return;

    try {
      const paperBackground = getComputedStyle(document.documentElement).getPropertyValue("--color-bg").trim();
      const dataUrl = await toPng(reportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: paperBackground || undefined,
      });
      const link = document.createElement("a");
      link.download = `ccbb-result-${id}.png`;
      link.href = dataUrl;
      link.click();
      setActionStatus("이미지 저장 완료");
      window.setTimeout(() => setActionStatus(""), 1800);
    } catch (caught) {
      setActionStatus("이미지 저장 실패");
      window.setTimeout(() => setActionStatus(""), 1800);
      console.error("Image save failed:", caught);
    }
  }

  async function shareResultLink() {
    const summary = caseData?.aiResult ? buildKakaoSummary(caseData, shareUrl) : shareUrl;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "시시비비 결과",
          text: summary,
          url: shareUrl,
        });
        setActionStatus("공유창을 열었어요");
        window.setTimeout(() => setActionStatus(""), 1800);
        return;
      } catch (error) {
        console.error("Native share failed:", { shareUrl, error });
      }
    }

    await copyText(`${summary}\n${shareUrl}`, "상대에게 공유할 내용 복사 완료");
  }

  if (isLoading) {
    return (
      <Shell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 rounded-lg border border-line bg-card p-8 text-center shadow-soft">
          <Loader2 className="animate-spin text-coral" size={34} />
          <p className="font-bold">CB쌤이 시비를 정리하는 중...</p>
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
            결과를 불러오지 못했어요
          </div>
          <p className="mt-2 text-sm leading-6">{error || "잠시 후 다시 시도해주세요."}</p>
          <Link href="/" className="mt-5 inline-flex rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white">
            처음으로 가기
          </Link>
        </div>
      </Shell>
    );
  }

  if (!caseData.aiResult) {
    return (
      <Shell>
        <div className="rounded-lg border border-line bg-card p-5 shadow-soft">
          <p className="text-sm font-bold text-coral">아직 정리 전</p>
          <h1 className="mt-2 text-2xl font-extrabold text-ink">링크 받은 사람의 작성을 기다리는 중입니다</h1>
          <p className="mt-3 text-sm leading-6 text-bluegray">
            함께 시비 가리기는 상대가 같은 링크에서 작성 완료하면 결과가 생성됩니다.
          </p>
          <Link href={`/duo/${id}`} className="mt-5 inline-flex rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white">
            공유 링크로 가기
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <ResultPageHeading />
      <div ref={reportRef} className="grid gap-4 rounded-lg bg-paper">
        {caseData.mode === "solo" ? (
          <SoloResultView result={caseData.aiResult as SoloResult} onCopyText={copyText} />
        ) : (
          <DuoResultView
            result={caseData.aiResult as DuoResult}
            aName={caseData.participants?.a?.name || "먼저 작성한 쪽"}
            bName={caseData.participants?.b?.name || "나중에 작성한 쪽"}
          />
        )}
      </div>
      <ResultActions
        status={actionStatus}
        onSaveImage={saveResultImage}
        onCopyLink={() => copyText(shareUrl, "결과 링크 복사 완료")}
        onShareLink={shareResultLink}
      />
      <ResultAdBanner />
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Link href={caseData.mode === "solo" ? "/solo" : "/duo"} className="flex items-center justify-center gap-2 rounded-lg border border-line bg-card px-4 py-3 text-sm font-semibold text-ink">
          <RotateCcw size={18} />
          다시 정리하기
        </Link>
        <Link href="/" className="flex items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white">
          시시비비 홈
        </Link>
      </div>
    </Shell>
  );
}

function ResultPageHeading() {
  return (
    <section className="mb-4 mt-6">
      <p className="text-sm font-extrabold text-coral">CB쌤 리포트</p>
      <h1 className="mt-1 flex items-start gap-2 text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
        <span className="shrink-0" aria-hidden="true">👩‍🏫</span>
        <span className="min-w-0">CB쌤의 시비 정리 결과</span>
      </h1>
      <p className="mt-2 text-sm font-medium leading-6 text-bluegray">
        싸움의 승자를 정하기보다, 엇갈린 부분과 풀어갈 말을 차분히 정리했어요.
      </p>
    </section>
  );
}

function ResultAdBanner() {
  return (
    <section className="mt-4 rounded-lg border border-line bg-card p-3 shadow-soft" aria-label="광고">
      <p className="mb-2 text-[11px] font-extrabold tracking-normal text-bluegray">AD</p>
      <div className="flex min-h-24 items-center justify-center rounded-lg bg-paper px-4 text-center text-xs font-semibold leading-5 text-bluegray">
        광고 영역
      </div>
    </section>
  );
}

function ResultActions({
  status,
  onSaveImage,
  onCopyLink,
  onShareLink,
}: {
  status: string;
  onSaveImage: () => void;
  onCopyLink: () => void;
  onShareLink: () => void;
}) {
  return (
    <section className="mt-4 rounded-lg border border-line bg-card p-4 shadow-soft">
      <div className="mb-3">
        <h2 className="text-base font-bold text-ink">결과 저장하고 공유하기</h2>
        <p className="mt-1 text-xs font-medium leading-5 text-bluegray">읽고 나서 필요한 방식으로 저장하거나 공유해요.</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <ActionButton icon={Download} label="결과 이미지 저장" onClick={onSaveImage} />
        <ActionButton icon={Copy} label="결과 링크 복사" onClick={onCopyLink} />
        <ActionButton icon={Share2} label="상대에게 결과 공유" onClick={onShareLink} />
      </div>
      {status ? (
        <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-mint px-3 py-2 text-xs font-bold text-ink">
          <Check size={14} />
          {status}
        </p>
      ) : null}
    </section>
  );
}

function ActionButton({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-paper px-3 text-sm font-semibold text-ink transition duration-150 hover:-translate-y-0.5 hover:border-coral active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
    >
      <Icon size={17} />
      {label}
    </button>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-6 sm:px-8">
      <BrandHeader />
      {children}
    </main>
  );
}

function SoloResultView({ result, onCopyText }: { result: SoloResult; onCopyText: (text: string, status: string) => void }) {
  return (
    <div className="grid gap-4">
      <HeroSummary title="CB쌤의 시비 정리" tags={result.fightType} summary={result.oneLineSummary} />
      <TopMetrics
        leftLabel="나"
        leftValue={result.faultRatio.me}
        rightLabel="상대"
        rightValue={result.faultRatio.other}
        temperature={result.fightTemperature}
      />
      <ComprehensiveAdviceCard>{result.comprehensiveAdvice || defaultComprehensiveAdvice}</ComprehensiveAdviceCard>
      <Card title="싸움이 커진 이유">{result.whyEscalated}</Card>
      <div className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        <Card title="내가 돌아볼 부분">{result.myResponsibility}</Card>
        <Card title="상대가 돌아볼 부분">{result.otherResponsibility}</Card>
      </div>
      <Card title="엇갈린 포인트">{result.misunderstandingPoint}</Card>
      <ConversationStepsCard />
      <ListCard title="지금은 피할 말" titleIcon="🚫" items={result.avoidSaying} />
      <MessageSuggestions suggestions={result.messageSuggestions} onCopyText={onCopyText} />
    </div>
  );
}

function DuoResultView({
  result,
  aName,
  bName,
}: {
  result: DuoResult;
  aName: string;
  bName: string;
}) {
  return (
    <div className="grid gap-4">
      <HeroSummary title="CB쌤의 시비 정리" tags={result.fightType} summary={result.coreSummary} />
      <TopMetrics
        leftLabel={aName}
        leftValue={result.faultRatio.a}
        rightLabel={bName}
        rightValue={result.faultRatio.b}
        temperature={result.fightTemperature}
      />
      <ComprehensiveAdviceCard>{result.comprehensiveAdvice || defaultComprehensiveAdvice}</ComprehensiveAdviceCard>
      <div className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        <Card title={`${aName} 느낀 것`} personName={aName} personTone="mint">{result.aFelt}</Card>
        <Card title={`${bName} 느낀 것`} personName={bName} personTone="coral">{result.bFelt}</Card>
      </div>
      <div className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        <Card title={`${aName} 오해한 부분`} personName={aName} personTone="mint">{result.misunderstandings.aMisunderstood}</Card>
        <Card title={`${bName} 오해한 부분`} personName={bName} personTone="coral">{result.misunderstandings.bMisunderstood}</Card>
      </div>
      <div className="grid gap-4 md:auto-rows-fr md:grid-cols-2">
        <Card title={`${aName} 돌아볼 부분`} personName={aName} personTone="mint">{result.aShouldAdmit}</Card>
        <Card title={`${bName} 돌아볼 부분`} personName={bName} personTone="coral">{result.bShouldAdmit}</Card>
      </div>
      <Card title="함께 풀어볼 문장" titleIcon="💬">
        {result.togetherMessage}
      </Card>
      <ConversationStepsCard />
      <ListCard title="지금은 피할 말" titleIcon="🚫" items={result.avoidSaying} />
    </div>
  );
}

const defaultComprehensiveAdvice =
  "CB쌤이 보기엔 이번 갈등은 한쪽의 잘못만으로 정리하기보다, 서로 어떤 감정이 건드려졌는지부터 확인하는 게 더 도움이 되는 상황이에요. 바로 사과나 결론을 요구하기보다, 먼저 각자가 서운했던 지점과 앞으로 바라는 행동을 분리해서 말해보는 편이 좋아요. 관계를 이어가고 싶다면 감정이 올라온 순간의 말투를 탓하기 전에, 같은 일이 다시 생겼을 때 어떻게 알려주고 멈출지 작은 약속을 정해보세요. 만약 같은 대화가 계속 반복된다면 잠깐 거리를 두고 각자 생각을 정리한 뒤 다시 이야기하는 것도 관계를 지키는 방식이 될 수 있어요.";

const adviceHighlightSignals = [
  ["작은 약속", 10],
  ["다음 대화", 10],
  ["다시 이야기", 9],
  ["풀어갈 말", 9],
  ["사과", 8],
  ["요청", 8],
  ["인정", 8],
  ["같은 일이 다시 생겼을 때", 8],
  ["오해", 6],
  ["상대 입장", 6],
  ["내 입장", 6],
  ["감정", 4],
  ["서운", 4],
  ["말투", 4],
] as const;

function ComprehensiveAdviceCard({ children }: { children: string }) {
  return (
    <section className="rounded-lg border border-line bg-card p-5 shadow-soft">
      <h2 className="flex items-center gap-2 text-base font-bold text-ink">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-base" aria-hidden="true">
          📝
        </span>
        CB쌤의 종합 의견
      </h2>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-bluegray">
        <HighlightedAdviceText text={children || defaultComprehensiveAdvice} />
      </p>
    </section>
  );
}

function HighlightedAdviceText({ text }: { text: string }) {
  const sentences = text.match(/[^.!?。！？\n]+[.!?。！？]?|\n+/g) ?? [text];
  const highlightedIndexes = new Set(
    sentences
      .map((sentence, index) => ({
        index,
        score: adviceHighlightSignals.reduce((total, [signal, score]) => total + (sentence.includes(signal) ? score : 0), 0),
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ index }) => index),
  );

  return sentences.map((sentence, index) => {
    if (!highlightedIndexes.has(index)) {
      return <span key={`${sentence}-${index}`}>{sentence}</span>;
    }

    return (
      <strong key={`${sentence}-${index}`} className="font-extrabold text-coralDark">
        {sentence}
      </strong>
    );
  });
}

function HeroSummary({ title, tags, summary }: { title: string; tags: string[]; summary: string }) {
  return (
    <section className="rounded-lg border border-line bg-card p-5 shadow-soft sm:p-6">
      <p className="text-sm font-bold text-coral">{title}</p>
      <h1 className="mt-3 text-2xl font-extrabold leading-snug tracking-normal text-ink sm:text-3xl">
        {summary || "이번 다툼은 감정과 표현 방식이 엇갈리며 커진 상황으로 보여요."}
      </h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className={`rounded-lg px-3 py-2 text-xs font-bold ${getFightTypeClass(tag)}`}>
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
}

function TopMetrics({ leftLabel, leftValue, rightLabel, rightValue, temperature }: { leftLabel: string; leftValue: number; rightLabel: string; rightValue: number; temperature: number }) {
  const temperatureState = getTemperatureState(temperature);
  const leftWidth = Math.max(0, Math.min(100, leftValue));
  const rightWidth = Math.max(0, Math.min(100, rightValue));
  const temperatureWidth = Math.max(0, Math.min(100, temperature));
  const temperatureFillStyle = getTemperatureFillStyle(temperatureWidth);

  return (
    <section className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
      <div className="h-full w-full min-w-0 rounded-lg border border-line bg-card p-5 shadow-soft">
        <div className="mb-4 flex items-center gap-2 font-bold text-ink">
          <Scale size={20} />
          시비 포인트
        </div>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-mintStrong">{leftLabel}</p>
            <p className="text-3xl font-extrabold text-ink">{leftValue}%</p>
          </div>
          <p className="pb-1 text-sm font-extrabold text-bluegray">:</p>
          <div className="text-right">
            <p className="text-sm font-bold text-warningText">{rightLabel}</p>
            <p className="text-3xl font-extrabold text-ink">{rightValue}%</p>
          </div>
        </div>
        <div className="flex h-5 overflow-hidden rounded-lg bg-ink/10">
          <div className="h-full bg-mintStrong" style={{ width: `${leftWidth}%` }} />
          <div className="h-full bg-coral" style={{ width: `${rightWidth}%` }} />
        </div>
        <p className="mt-3 text-xs font-semibold leading-5 text-bluegray">
          누가 이겼는지보다, 어디서 엇갈렸는지 보여줘요.
        </p>
      </div>
      <div className="h-full w-full min-w-0 rounded-lg border border-line bg-card p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-3 font-bold text-ink">
          <div className="flex items-center gap-2">
            <span className="text-lg leading-none" aria-hidden="true">
              🌡️
            </span>
            싸움 온도
          </div>
        </div>
        <p className={`text-4xl font-extrabold ${temperatureState.textClass}`}>{temperature}°C</p>
        <div className="mt-4 h-3 overflow-hidden rounded-lg bg-card/80 ring-1 ring-ink/10">
          <div className="h-full rounded-lg" style={temperatureFillStyle} />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] font-semibold leading-none text-bluegray">
          <span>0°C</span>
          <span>100°C</span>
        </div>
        <p className={`mt-3 text-sm font-bold ${temperatureState.textClass}`}>{temperatureState.label}</p>
        <p className="mt-2 text-sm font-semibold text-bluegray">{temperatureState.description}</p>
      </div>
    </section>
  );
}

function getTemperatureFillStyle(temperature: number) {
  const mintIntensity = Math.round((temperature / 50) * 100);
  const softCoralIntensity = Math.round(42 + ((temperature - 51) / 24) * 18);
  const hotCoralIntensity = Math.round(60 + ((temperature - 76) / 24) * 40);
  const temperatureColor =
    temperature <= 50
      ? `color-mix(in srgb, var(--color-mint) ${100 - mintIntensity}%, var(--color-mint-strong) ${mintIntensity}%)`
      : temperature <= 75
        ? `color-mix(in srgb, var(--color-card) ${100 - softCoralIntensity}%, var(--color-primary) ${softCoralIntensity}%)`
        : `color-mix(in srgb, var(--color-card) ${100 - hotCoralIntensity}%, var(--color-primary) ${hotCoralIntensity}%)`;

  return {
    width: `${temperature}%`,
    background: temperatureColor,
  };
}

function getTemperatureState(temperature: number) {
  if (temperature <= 25) {
    return {
      label: "차분함",
      description: "지금은 감정을 확인하며 말해볼 수 있는 상태예요.",
      textClass: "text-mintStrong",
    };
  }

  if (temperature <= 69) {
    return {
      label: "주의 구간",
      description: "감정이 올라와 있어서 바로 반박하면 커질 수 있어요.",
      textClass: "text-warningText",
    };
  }

  return {
    label: temperature >= 90 ? "폭발 직전" : "뜨거워지는 중",
    description: temperature >= 90 ? "바로 설득하려 하기보다 잠깐 거리를 두는 편이 좋아요." : "지금은 이기는 말보다 덜 다치게 말하는 게 우선이에요.",
    textClass: temperature >= 90 ? "text-coralDark" : "text-warningText",
  };
}

function getFightTypeClass(tag: string) {
  if (tag.includes("말투") || tag.includes("폭발")) return "bg-warning text-warningText";
  if (tag.includes("서운")) return "bg-mint text-ink";
  if (tag.includes("회피") || tag.includes("추궁")) return "bg-paper text-bluegray";
  if (tag.includes("오해") || tag.includes("누적")) return "bg-warning text-warningText";
  if (tag.includes("기대")) return "bg-mint text-ink";
  if (tag.includes("경계")) return "bg-warning text-warningText";
  return "bg-mint text-ink";
}

function Card({
  title,
  children,
  action,
  titleIcon,
  personName,
  personTone,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  titleIcon?: React.ReactNode;
  personName?: string;
  personTone?: "mint" | "coral";
}) {
  const personClass =
    personTone === "mint"
      ? "border-l-mintStrong"
      : personTone === "coral"
        ? "border-l-coral"
        : "";
  const badgeClass =
    personTone === "mint"
      ? "bg-mint text-ink"
      : personTone === "coral"
        ? "bg-warning text-warningText"
        : "";

  return (
    <section className={`h-full w-full min-w-0 rounded-lg border border-line bg-card p-5 shadow-soft ${personTone ? `border-l-4 ${personClass}` : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {personName ? <span className={`mb-2 inline-flex rounded-lg px-2.5 py-1 text-xs font-bold ${badgeClass}`}>{personName}</span> : null}
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            {titleIcon ? (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-base" aria-hidden="true">
                {titleIcon}
              </span>
            ) : null}
            {title}
          </h2>
        </div>
        {action}
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-bluegray">{children || "분석 결과가 비어 있습니다."}</p>
    </section>
  );
}

function ListCard({ title, titleIcon, items }: { title: string; titleIcon?: React.ReactNode; items: string[] }) {
  return (
    <section className="rounded-lg border border-line bg-card p-5 shadow-soft">
      <h2 className="flex items-center gap-2 text-base font-bold text-ink">
        {titleIcon ? (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-warning text-base" aria-hidden="true">
            {titleIcon}
          </span>
        ) : null}
        {title}
      </h2>
      <ul className="mt-3 grid gap-2">
        {items.filter(Boolean).map((item) => (
          <li key={item} className="rounded-lg bg-paper px-3 py-3 text-sm leading-6 text-bluegray">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ConversationStepsCard() {
  const steps = [
    ["1", "먼저 인정하기", "상대가 느꼈을 감정을 한 문장으로 먼저 확인해요."],
    ["2", "그다음 설명하기", "내가 왜 그렇게 받아들였는지 변명보다 상황으로 말해요."],
    ["3", "마지막에 요청하기", "다음에는 어떻게 해주면 좋을지 작게 부탁해요."],
  ];

  return (
    <section className="rounded-lg border border-line bg-card p-5 shadow-soft">
      <h2 className="text-base font-bold text-ink">다음 대화 순서</h2>
      <div className="mt-3 grid gap-2.5">
        {steps.map(([step, title, text]) => (
          <div key={step} className="flex gap-3 rounded-lg bg-paper p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-mint text-xs font-extrabold text-ink">
              {step}
            </span>
            <div>
              <p className="text-sm font-bold text-ink">{title}</p>
              <p className="mt-1 text-sm leading-6 text-bluegray">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function MessageSuggestions({
  suggestions,
  onCopyText,
}: {
  suggestions: SoloResult["messageSuggestions"];
  onCopyText: (text: string, status: string) => void;
}) {
  const items = [
    ["부드러운 버전", suggestions.soft],
    ["짧고 담백한 버전", suggestions.short],
    ["단호하지만 싸우지 않는 버전", suggestions.firm],
  ];

  return (
    <section className="rounded-lg border border-line bg-card p-5 shadow-soft">
      <div className="mb-4 flex items-center gap-2 font-bold text-ink">
        <MessageCircle size={20} />
        지금 보내기 좋은 말
      </div>
      <div className="grid gap-3">
        {items.map(([label, message]) => (
          <div key={label} className="rounded-lg bg-paper p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold text-coral">{label}</p>
              <button
                type="button"
                onClick={() => onCopyText(message, `${label} 복사 완료`)}
                className="inline-flex items-center gap-1 rounded-lg bg-card px-3 py-2 text-xs font-semibold text-ink"
              >
                <Copy size={14} />
                복사
              </button>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-ink">{message || "추천 문장이 비어 있습니다."}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function buildKakaoSummary(caseData: ConflictCase, url: string) {
  const result = caseData.aiResult;
  if (!result) return url;

  const fightType = result.fightType?.slice(0, 2).join(", ") || "갈등 정리형";
  const temperature = `${result.fightTemperature}°C`;

  if (result.mode === "solo") {
    return [
      "[시시비비 결과]",
      result.oneLineSummary,
      `다툼 유형: ${fightType}`,
      `시비 포인트: 나 ${result.faultRatio.me}% · 상대 ${result.faultRatio.other}%`,
      `싸움 온도: ${temperature}`,
      `결과 보기: ${url}`,
    ].join("\n");
  }

  const aName = caseData.participants?.a?.name || "먼저 작성한 쪽";
  const bName = caseData.participants?.b?.name || "나중에 작성한 쪽";

  return [
    "[시시비비 결과]",
    result.coreSummary,
    `다툼 유형: ${fightType}`,
    `시비 포인트: ${aName} ${result.faultRatio.a}% · ${bName} ${result.faultRatio.b}%`,
    `싸움 온도: ${temperature}`,
    `같이 볼 링크: ${url}`,
  ].join("\n");
}
