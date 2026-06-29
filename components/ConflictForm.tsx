"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ChevronDown, Send } from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";
import { LoadingScreen, analysisLoadingMessages } from "@/components/LoadingScreen";
import { apiFetch } from "@/lib/apiClient";
import { normalizeParticipantName } from "@/lib/koreanParticles";
import type { CaseMode } from "@/types/case";
import {
  ageRanges,
  apologyStyles,
  conflictResponseTypes,
  conflictFrequencies,
  conversationStyles,
  desiredOutcomes,
  genders,
  relationPeriods,
  relationTypes,
} from "@/lib/formOptions";

type FormValue = string | number;
type FormState = Record<string, FormValue>;

const commonInitial = {
  relationType: "연인",
  relationTypeOther: "",
  relationPeriod: "1~6개월",
  conflictFrequency: "가끔 있음",
  desiredOutcome: "화해하고 싶다",
  incident: "",
};

const soloInitial: FormState = {
  ...commonInitial,
  myWordsActions: "",
  otherWordsActions: "",
  beforeMood: "",
  hunger: 3,
  tiredness: 3,
  stress: 3,
  afterMood: "",
  hurt: 3,
  unfairness: 3,
  reconciliationWill: 3,
  ageRange: "",
  gender: "",
  mbti: "",
  conversationStyle: "",
  conflictResponseType: "",
  apologyStyle: "",
};

const duoInitial: FormState = {
  ...commonInitial,
  aPosition: "",
  aWordsActions: "",
  aBeforeMood: "",
  aHunger: 3,
  aTiredness: 3,
  aStress: 3,
  aAfterMood: "",
  aHurt: 3,
  aUnfairness: 3,
  aReconciliationWill: 3,
  aAgeRange: "",
  aGender: "",
  aMbti: "",
  aConversationStyle: "",
  aConflictResponseType: "",
  aApologyStyle: "",
  bPosition: "",
  bWordsActions: "",
  bBeforeMood: "",
  bHunger: 3,
  bTiredness: 3,
  bStress: 3,
  bAfterMood: "",
  bHurt: 3,
  bUnfairness: 3,
  bReconciliationWill: 3,
  bAgeRange: "",
  bGender: "",
  bMbti: "",
  bConversationStyle: "",
  bConflictResponseType: "",
  bApologyStyle: "",
};

const linkLoadingMessages = ["상대에게 보낼 링크를 만드는 중...", "입력 내용을 안전하게 정리하는 중..."];
type SubmitResponse = { id: string };

export function ConflictForm({ mode }: { mode: CaseMode }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => (mode === "solo" ? soloInitial : duoInitial));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [missingKeys, setMissingKeys] = useState<string[]>([]);
  const [participantName, setParticipantName] = useState("");
  const [isNameConfirmed, setIsNameConfirmed] = useState(mode === "solo");

  const title = mode === "solo" ? "혼자 시비 가리기" : "함께 시비 가리기";
  const description =
    mode === "solo"
      ? "입력한 상황을 바탕으로 CB쌤이 엇갈린 부분과 풀어갈 말을 정리해줘요."
      : "내 입장을 먼저 작성하면 상대에게 보낼 공유 링크가 만들어집니다.";

  const requiredKeys = useMemo(
    () =>
      mode === "solo"
        ? ["incident", "myWordsActions", "otherWordsActions", "beforeMood", "afterMood"]
        : ["incident", "aPosition", "aWordsActions", "aBeforeMood", "aAfterMood"],
    [mode],
  );

  const progress = useMemo(() => {
    const filled = requiredKeys.filter((key) => String(form[key] || "").trim()).length;
    return Math.round((filled / requiredKeys.length) * 100);
  }, [form, requiredKeys]);

  function update(key: string, value: FormValue) {
    setForm((current) => ({ ...current, [key]: value }));
    if (String(value).trim()) {
      setMissingKeys((current) => current.filter((missingKey) => missingKey !== key));
    }
  }

  function scrollToField(key: string) {
    requestAnimationFrame(() => {
      document.querySelector(`[data-field-key="${key}"]`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const emptyRequiredKeys = requiredKeys.filter((key) => !String(form[key] || "").trim());
    const relationOtherMissing = form.relationType === "기타" && !String(form.relationTypeOther || "").trim();
    const nextMissingKeys = relationOtherMissing ? [...emptyRequiredKeys, "relationTypeOther"] : emptyRequiredKeys;

    if (nextMissingKeys.length > 0) {
      setMissingKeys(nextMissingKeys);
      setError("작성하지 않은 칸이 있어요. 표시된 부분을 채워주세요.");
      scrollToField(nextMissingKeys[0]);
      return;
    }
    setMissingKeys([]);

    setIsLoading(true);
    try {
      const payload = mode === "solo" ? { mode, inputData: form } : { inputData: form, participantName };
      const data = await apiFetch<SubmitResponse>(mode === "solo" ? "/api/analyze" : "/api/duo/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        context: mode === "solo" ? "solo analysis submit" : "duo share link start",
        userMessage: mode === "solo" ? "분석 요청에 실패했어요. 입력 내용을 확인한 뒤 다시 시도해주세요." : "공유 링크 생성에 실패했어요. 잠시 후 다시 시도해주세요.",
      });

      router.push(mode === "solo" ? `/result/${data.id}` : `/duo/${data.id}?created=1`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "요청 처리에 실패했어요. 잠시 후 다시 시도해주세요.");
      setIsLoading(false);
    }
  }

  if (mode === "duo" && !isNameConfirmed) {
    return (
      <ParticipantNameGate
        title="이름이나 닉네임을 알려주세요"
        description="편한 이름으로 적어주세요. 결과에서 입장을 구분하는 데만 사용돼요."
        submitLabel="다음으로"
        onSubmit={(name) => {
          setParticipantName(name);
          setIsNameConfirmed(true);
        }}
      />
    );
  }

  if (isLoading) {
    return (
      <LoadingScreen
        messages={mode === "solo" ? analysisLoadingMessages : linkLoadingMessages}
        description={
          mode === "solo"
            ? "입력창은 잠시 접어두고, CB쌤이 상황을 차분히 정리하고 있어요."
            : "입력창은 잠시 접어두고, 상대에게 보낼 링크를 만들고 있어요."
        }
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-8">
      <BrandHeader />
      <header className="mb-6">
        <p className="text-sm font-bold text-coral">{title}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-normal text-ink">어떤 일이 있었는지 알려주세요</h1>
        <p className="mt-3 text-sm leading-6 text-bluegray">{description}</p>
      </header>

      <form onSubmit={onSubmit} className="grid gap-4">
        <Section title="먼저 관계를 알려주세요">
          <Select label="관계 유형" value={form.relationType} onChange={(value) => update("relationType", value)} options={relationTypes} />
          {form.relationType === "기타" ? (
            <Input
              label="어떤 관계인가요?"
              value={form.relationTypeOther}
              onChange={(value) => update("relationTypeOther", value)}
              placeholder="예: 지인, 친척"
              fieldKey="relationTypeOther"
              error={missingKeys.includes("relationTypeOther")}
            />
          ) : null}
          <Select label="관계 기간" value={form.relationPeriod} onChange={(value) => update("relationPeriod", value)} options={relationPeriods} />
          <Select
            label="갈등 빈도"
            value={form.conflictFrequency}
            onChange={(value) => update("conflictFrequency", value)}
            options={conflictFrequencies}
          />
        </Section>

        <Section title="무슨 일이 있었나요?">
          <Textarea
            label="사건 설명"
            value={form.incident}
            onChange={(value) => update("incident", value)}
            placeholder="기억나는 순서대로 편하게 적어주세요."
            fieldKey="incident"
            error={missingKeys.includes("incident")}
          />
          <Select
            label="어떻게 풀고 싶나요?"
            value={form.desiredOutcome}
            onChange={(value) => update("desiredOutcome", value)}
            options={desiredOutcomes}
          />
        </Section>

        {mode === "solo" ? (
          <SoloFields form={form} update={update} missingKeys={missingKeys} />
        ) : (
          <PersonFields title={`${participantName} 입장 작성`} prefix="a" form={form} update={update} displayName={participantName} missingKeys={missingKeys} />
        )}

        <FormProgress progress={progress} filled={requiredKeys.filter((key) => String(form[key] || "").trim()).length} total={requiredKeys.length} />

        {error ? (
          <div className="flex gap-2 rounded-lg border border-warningText/20 bg-warning p-4 text-sm font-semibold text-warningText">
            <AlertCircle size={18} />
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={isLoading}
          className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-ink px-5 py-4 text-base font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send size={20} />
          {mode === "solo" ? "CB쌤에게 정리 맡기기" : "상대에게 보낼 링크 만들기"}
        </button>
      </form>
    </main>
  );
}

export function ParticipantNameGate({
  title,
  description,
  submitLabel,
  onSubmit,
}: {
  title: string;
  description: string;
  submitLabel: string;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeParticipantName(name);

    if (!normalized) {
      setError("이름이나 닉네임을 입력해주세요.");
      return;
    }

    setError("");
    onSubmit(normalized);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-6 sm:px-8">
      <BrandHeader />

      <form onSubmit={submit} className="rounded-lg border border-line bg-card p-5 shadow-soft">
        <p className="text-sm font-bold text-coral">함께 시비 가리기</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-normal text-ink">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-bluegray">{description}</p>

        <label className="mt-6 grid gap-2">
          <span className="text-sm font-bold text-ink">이름/닉네임</span>
          <input
            value={name}
            maxLength={8}
            onChange={(event) => setName(event.target.value)}
            placeholder="예: 장원영, 워뇨"
            className="min-h-12 rounded-lg border border-line bg-paper px-3 text-sm outline-none focus:border-coral"
          />
          <span className="text-xs font-semibold text-bluegray">최대 8자까지 입력할 수 있어요.</span>
        </label>

        {error ? (
          <div className="mt-4 flex gap-2 rounded-lg border border-warningText/20 bg-warning p-4 text-sm font-semibold text-warningText">
            <AlertCircle size={18} />
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          className="mt-6 flex min-h-14 w-full items-center justify-center rounded-lg bg-ink px-5 py-4 text-base font-semibold text-white shadow-soft transition hover:-translate-y-0.5"
        >
          {submitLabel}
        </button>
      </form>
    </main>
  );
}

export function DuoCounterpartForm({ id, participantName, onCompleted }: { id: string; participantName: string; onCompleted: () => void }) {
  const [form, setForm] = useState<FormState>(() => duoInitial);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [missingKeys, setMissingKeys] = useState<string[]>([]);
  const requiredKeys = useMemo(() => ["bPosition", "bWordsActions", "bBeforeMood", "bAfterMood"], []);
  const filled = requiredKeys.filter((key) => String(form[key] || "").trim()).length;
  const progress = Math.round((filled / requiredKeys.length) * 100);

  function update(key: string, value: FormValue) {
    setForm((current) => ({ ...current, [key]: value }));
    if (String(value).trim()) {
      setMissingKeys((current) => current.filter((missingKey) => missingKey !== key));
    }
  }

  function scrollToField(key: string) {
    requestAnimationFrame(() => {
      document.querySelector(`[data-field-key="${key}"]`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const nextMissingKeys = requiredKeys.filter((key) => !String(form[key] || "").trim());
    if (nextMissingKeys.length > 0) {
      setMissingKeys(nextMissingKeys);
      setError("작성하지 않은 칸이 있어요. 표시된 부분을 채워주세요.");
      scrollToField(nextMissingKeys[0]);
      return;
    }
    setMissingKeys([]);

    setIsLoading(true);

    try {
      await apiFetch<SubmitResponse>(`/api/duo/${id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputData: form, participantName }),
        context: "duo counterpart complete",
        userMessage: "분석 요청에 실패했어요. 입력 내용을 확인한 뒤 다시 시도해주세요.",
      });

      onCompleted();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "요청 처리에 실패했어요. 잠시 후 다시 시도해주세요.");
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <PersonFields title={`${participantName} 입장 작성`} prefix="b" form={form} update={update} displayName={participantName} missingKeys={missingKeys} />

      {error ? (
        <div className="flex gap-2 rounded-lg border border-warningText/20 bg-warning p-4 text-sm font-semibold text-warningText">
          <AlertCircle size={18} />
          {error}
        </div>
      ) : null}

      <FormProgress progress={progress} filled={filled} total={requiredKeys.length} />

      <button
        type="submit"
        disabled={isLoading}
        className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-ink px-5 py-4 text-base font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send size={20} />
        작성 완료하고 결과 보기
      </button>
    </form>
  );
}

function SoloFields({ form, update, missingKeys }: { form: FormState; update: (key: string, value: FormValue) => void; missingKeys: string[] }) {
  return (
    <>
      <Section title="서로 오간 말과 행동">
        <Textarea label="나는 어떻게 말하거나 행동했나요?" value={form.myWordsActions} onChange={(value) => update("myWordsActions", value)} fieldKey="myWordsActions" error={missingKeys.includes("myWordsActions")} />
        <Textarea label="상대는 어떻게 말하거나 행동했나요?" value={form.otherWordsActions} onChange={(value) => update("otherWordsActions", value)} fieldKey="otherWordsActions" error={missingKeys.includes("otherWordsActions")} />
      </Section>
      <Section title="싸우기 전 상태">
        <Input
          label="싸우기 전 내 기분은 어땠나요?"
          value={form.beforeMood}
          onChange={(value) => update("beforeMood", value)}
          placeholder="예: 평소처럼 괜찮았어요 / 이미 피곤했어요"
          fieldKey="beforeMood"
          error={missingKeys.includes("beforeMood")}
        />
        <Slider label="배고픔 지수" value={Number(form.hunger)} onChange={(value) => update("hunger", value)} />
        <Slider label="피곤함 지수" value={Number(form.tiredness)} onChange={(value) => update("tiredness", value)} minLabel="개운함" maxLabel="녹초" />
        <Slider label="스트레스 지수" value={Number(form.stress)} onChange={(value) => update("stress", value)} minLabel="낮음" maxLabel="터질 듯함" />
      </Section>
      <Section title="싸운 후 상태">
        <Input
          label="싸운 후 내 상태는 어땠나요?"
          value={form.afterMood}
          onChange={(value) => update("afterMood", value)}
          placeholder="예: 억울했어요 / 아직 화가 나요"
          fieldKey="afterMood"
          error={missingKeys.includes("afterMood")}
        />
        <Slider label="화남 지수" value={Number(form.hurt)} onChange={(value) => update("hurt", value)} minLabel="거의 안 남" maxLabel="많이 화남" />
        <Slider label="억울함 지수" value={Number(form.unfairness)} onChange={(value) => update("unfairness", value)} minLabel="괜찮음" maxLabel="너무 억울함" />
        <Slider label="화해 의지" value={Number(form.reconciliationWill)} onChange={(value) => update("reconciliationWill", value)} minLabel="거리두고 싶음" maxLabel="풀고 싶음" />
      </Section>
      <OptionalFields prefix="" form={form} update={update} />
    </>
  );
}

function PersonFields({
  title,
  prefix,
  form,
  update,
  displayLabel,
  particle,
  displayName,
  missingKeys = [],
}: {
  title: string;
  prefix: "a" | "b";
  form: FormState;
  update: (key: string, value: FormValue) => void;
  displayLabel?: string;
  particle?: string;
  displayName?: string;
  missingKeys?: string[];
}) {
  const name = displayName ? normalizeParticipantName(displayName) : "";
  const positionLabel = name ? `${name} 입장` : displayLabel ?? (prefix === "a" ? "내 입장" : "상대 입장");
  const wordsLabel = name ? `${name}의 말/행동` : particle ? `${particle} 한 말/행동` : prefix === "a" ? "내가 한 말/행동" : "상대가 한 말/행동";
  const stateLabel = name ? `${name}의` : displayLabel ?? (prefix === "a" ? "내" : "상대");
  return (
    <>
      <Section title={title}>
        <Textarea label={positionLabel} value={form[`${prefix}Position`]} onChange={(value) => update(`${prefix}Position`, value)} fieldKey={`${prefix}Position`} error={missingKeys.includes(`${prefix}Position`)} />
        <Textarea label={wordsLabel} value={form[`${prefix}WordsActions`]} onChange={(value) => update(`${prefix}WordsActions`, value)} fieldKey={`${prefix}WordsActions`} error={missingKeys.includes(`${prefix}WordsActions`)} />
      </Section>
      <Section title="싸우기 전 상태">
        <Input
          label={`싸우기 전 ${stateLabel} 기분은 어땠나요?`}
          value={form[`${prefix}BeforeMood`]}
          onChange={(value) => update(`${prefix}BeforeMood`, value)}
          placeholder="예: 평소처럼 괜찮았어요 / 이미 피곤했어요"
          fieldKey={`${prefix}BeforeMood`}
          error={missingKeys.includes(`${prefix}BeforeMood`)}
        />
        <Slider label={`${stateLabel} 배고픔 지수`} value={Number(form[`${prefix}Hunger`])} onChange={(value) => update(`${prefix}Hunger`, value)} />
        <Slider label={`${stateLabel} 피곤함 지수`} value={Number(form[`${prefix}Tiredness`])} onChange={(value) => update(`${prefix}Tiredness`, value)} minLabel="개운함" maxLabel="녹초" />
        <Slider label={`${stateLabel} 스트레스 지수`} value={Number(form[`${prefix}Stress`])} onChange={(value) => update(`${prefix}Stress`, value)} minLabel="낮음" maxLabel="터질 듯함" />
      </Section>
      <Section title="싸운 후 상태">
        <Input
          label={`싸운 후 ${stateLabel} 상태는 어땠나요?`}
          value={form[`${prefix}AfterMood`]}
          onChange={(value) => update(`${prefix}AfterMood`, value)}
          placeholder="예: 억울했어요 / 아직 화가 나요"
          fieldKey={`${prefix}AfterMood`}
          error={missingKeys.includes(`${prefix}AfterMood`)}
        />
        <Slider label={`${stateLabel} 화남 지수`} value={Number(form[`${prefix}Hurt`])} onChange={(value) => update(`${prefix}Hurt`, value)} minLabel="거의 안 남" maxLabel="많이 화남" />
        <Slider label={`${stateLabel} 억울함 지수`} value={Number(form[`${prefix}Unfairness`])} onChange={(value) => update(`${prefix}Unfairness`, value)} minLabel="괜찮음" maxLabel="너무 억울함" />
        <Slider label={`${stateLabel} 화해 의지`} value={Number(form[`${prefix}ReconciliationWill`])} onChange={(value) => update(`${prefix}ReconciliationWill`, value)} minLabel="거리두고 싶음" maxLabel="풀고 싶음" />
      </Section>
      <OptionalFields prefix={prefix} form={form} update={update} title={name ? `${name} 선택 입력` : `${stateLabel} 선택 입력`} />
    </>
  );
}

function OptionalFields({ prefix, form, update, title = "선택 입력" }: { prefix: "" | "a" | "b"; form: FormState; update: (key: string, value: FormValue) => void; title?: string }) {
  const key = (name: string) => (prefix ? `${prefix}${name[0].toUpperCase()}${name.slice(1)}` : name);
  return (
    <Section
      title={title}
      collapsible
      defaultOpen={false}
      helperText="여기는 선택이지만, 채워주면 CB쌤이 말투와 사과 방식까지 더 현실적으로 정리해줘요."
      highlight
    >
      <Select label="평소 대화 스타일" value={form[key("conversationStyle")]} onChange={(value) => update(key("conversationStyle"), value)} options={["", ...conversationStyles]} />
      <Select
        label="갈등 대처 유형"
        value={form[key("conflictResponseType")]}
        onChange={(value) => update(key("conflictResponseType"), value)}
        options={["", ...conflictResponseTypes]}
      />
      <Select label="사과 선호 방식" value={form[key("apologyStyle")]} onChange={(value) => update(key("apologyStyle"), value)} options={["", ...apologyStyles]} />
      <Select label="나이대" value={form[key("ageRange")]} onChange={(value) => update(key("ageRange"), value)} options={["", ...ageRanges]} />
      <Select label="성별" value={form[key("gender")]} onChange={(value) => update(key("gender"), value)} options={["", ...genders]} />
    </Section>
  );
}

function FormProgress({ progress, filled, total }: { progress: number; filled: number; total: number }) {
  return (
    <section className="rounded-lg border border-line bg-card p-3 shadow-soft">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-ink">정리에 필요한 내용</p>
          <p className="mt-0.5 text-xs font-semibold text-bluegray">
            {filled}/{total}개 채움
          </p>
        </div>
        <span className="rounded-lg bg-mint px-2.5 py-1.5 text-sm font-extrabold text-ink">{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-lg bg-ink/10">
        <div className="h-full rounded-lg bg-coral transition-all" style={{ width: `${progress}%` }} />
      </div>
    </section>
  );
}

function Section({
  title,
  children,
  collapsible = false,
  defaultOpen = true,
  helperText,
  highlight = false,
}: {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  helperText?: string;
  highlight?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className={`rounded-lg border p-4 shadow-soft sm:p-5 ${highlight ? "border-coral/25 bg-card" : "border-line bg-card"}`}>
      {collapsible ? (
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="flex w-full items-start justify-between gap-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-2">
              <h2 className="text-lg font-bold text-ink">{title}</h2>
              {highlight ? <span className="rounded-lg bg-coral px-2 py-1 text-[11px] font-bold text-white">분석 디테일 UP</span> : null}
            </span>
            {helperText ? <span className="mt-2 block text-sm font-semibold leading-6 text-bluegray">{helperText}</span> : null}
          </span>
          <span className="mr-1 mt-0.5 inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-paper px-2.5 py-1.5 text-xs font-bold text-ink sm:mr-2">
            {isOpen ? "접기" : "열기"}
            <ChevronDown size={16} className={`text-bluegray transition ${isOpen ? "rotate-180" : ""}`} />
          </span>
        </button>
      ) : (
        <h2 className="mb-4 text-lg font-bold text-ink">{title}</h2>
      )}
      {isOpen ? <div className={`${collapsible ? "mt-4" : ""} grid gap-4`}>{children}</div> : null}
    </section>
  );
}

function FieldShell({ label, children, fieldKey, error = false }: { label: string; children: React.ReactNode; fieldKey?: string; error?: boolean }) {
  return (
    <label className="grid gap-2 scroll-mt-24" data-field-key={fieldKey}>
      <span className="flex items-center justify-between gap-2 text-sm font-bold text-ink">
        <span>{label}</span>
        {error ? <span className="shrink-0 rounded-lg bg-warning px-2 py-1 text-[11px] font-bold text-warningText">작성해주세요</span> : null}
      </span>
      {children}
    </label>
  );
}

function Select({ label, value, onChange, options, fieldKey, error = false }: { label: string; value: FormValue; onChange: (value: string) => void; options: string[]; fieldKey?: string; error?: boolean }) {
  return (
    <FieldShell label={label} fieldKey={fieldKey} error={error}>
      <select value={String(value)} onChange={(event) => onChange(event.target.value)} className={`min-h-12 rounded-lg border px-3 text-sm outline-none focus:border-coral ${error ? "border-coral bg-warning/40" : "border-line bg-paper"}`}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option || "선택 안 함"}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

function Input({ label, value, onChange, placeholder, fieldKey, error = false }: { label: string; value: FormValue; onChange: (value: string) => void; placeholder?: string; fieldKey?: string; error?: boolean }) {
  return (
    <FieldShell label={label} fieldKey={fieldKey} error={error}>
      <input
        value={String(value)}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`min-h-12 rounded-lg border px-3 text-sm outline-none focus:border-coral ${error ? "border-coral bg-warning/40" : "border-line bg-paper"}`}
      />
    </FieldShell>
  );
}

function Textarea({ label, value, onChange, placeholder, fieldKey, error = false }: { label: string; value: FormValue; onChange: (value: string) => void; placeholder?: string; fieldKey?: string; error?: boolean }) {
  return (
    <FieldShell label={label} fieldKey={fieldKey} error={error}>
      <textarea
        value={String(value)}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={5}
        className={`rounded-lg border px-3 py-3 text-sm leading-6 outline-none focus:border-coral ${error ? "border-coral bg-warning/40" : "border-line bg-paper"}`}
      />
    </FieldShell>
  );
}

function Slider({
  label,
  value,
  onChange,
  minLabel = "괜찮음",
  maxLabel = "예민해질 정도",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  minLabel?: string;
  maxLabel?: string;
}) {
  const sliderValue = Math.max(0, Math.min(5, value));

  return (
    <FieldShell label={label}>
      <div className="rounded-lg border border-line bg-paper px-3 py-2.5">
        <div className="grid grid-cols-[1fr_2.5rem] items-center gap-3">
          <div className="relative">
            <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-1">
              {[0, 1, 2, 3, 4, 5].map((tick) => (
                <span key={tick} className="h-2.5 w-px bg-ink/30" />
              ))}
            </div>
            <input type="range" min={0} max={5} value={sliderValue} onChange={(event) => onChange(Number(event.target.value))} className="relative z-10 w-full accent-coral" />
          </div>
          <span className="text-right text-sm font-extrabold text-ink">{sliderValue}</span>
        </div>
        <div className="-mt-0.5 grid grid-cols-[1fr_2.5rem] gap-3" aria-hidden="true">
          <div className="flex justify-between px-1 text-[10px] font-bold leading-none text-bluegray/80">
            {[0, 1, 2, 3, 4, 5].map((tick) => (
              <span key={tick}>{tick}</span>
            ))}
          </div>
          <span />
        </div>
        <div className="mt-1 grid grid-cols-[1fr_2.5rem] gap-3">
          <div className="flex justify-between text-[11px] font-semibold leading-none text-bluegray">
            <span>{minLabel}</span>
            <span>{maxLabel}</span>
          </div>
          <span />
        </div>
      </div>
    </FieldShell>
  );
}
