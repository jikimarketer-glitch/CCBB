import Link from "next/link";
import { MessageCircle, SearchCheck, User } from "lucide-react";
import { BrandHeader } from "@/components/BrandHeader";

const highlights = [
  { icon: SearchCheck, label: "오해 지점", text: "서로 다르게 받아들인 부분을 짚어줘요.", tone: "bg-mint text-ink" },
  { icon: User, label: "상대 입장", text: "상대가 왜 그렇게 느꼈을지 같이 보여줘요.", tone: "bg-warning text-warningText" },
];

function DuoPeopleIcon() {
  return (
    <span className="relative inline-flex h-6 w-8 shrink-0 items-center justify-center" aria-hidden="true">
      <User size={20} strokeWidth={2.5} className="absolute left-0 top-1" />
      <User size={20} strokeWidth={2.5} className="absolute right-0 top-0" />
    </span>
  );
}

export default function HomePage() {
  const fightTemperature = 78;
  const mintIntensity = Math.round((fightTemperature / 50) * 100);
  const softCoralIntensity = Math.round(42 + ((fightTemperature - 51) / 24) * 18);
  const hotCoralIntensity = Math.round(60 + ((fightTemperature - 76) / 24) * 40);
  const temperatureColor =
    fightTemperature <= 50
      ? `color-mix(in srgb, var(--color-mint) ${100 - mintIntensity}%, var(--color-mint-strong) ${mintIntensity}%)`
      : fightTemperature <= 75
        ? `color-mix(in srgb, var(--color-card) ${100 - softCoralIntensity}%, var(--color-primary) ${softCoralIntensity}%)`
        : `color-mix(in srgb, var(--color-card) ${100 - hotCoralIntensity}%, var(--color-primary) ${hotCoralIntensity}%)`;
  const temperatureFillStyle = {
    width: `${fightTemperature}%`,
    background: temperatureColor,
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-4 sm:px-8 sm:py-5 lg:py-4">
      <BrandHeader asLink={false} className="mb-0 py-1" />

      <section className="grid flex-1 content-center gap-3 pb-6 pt-2 md:grid-cols-[1.04fr_0.96fr] md:items-stretch md:gap-x-8 lg:gap-x-10 lg:pb-2 lg:pt-0">
        <div className="md:col-start-1 md:row-start-1 md:flex md:flex-col md:justify-end md:-translate-y-1">
          <div className="-ml-1 inline-flex items-center gap-1.5 rounded-lg bg-mint py-1.5 pl-2 pr-3 text-sm font-bold text-ink">
            <span className="text-base leading-none" aria-hidden="true">🤔</span>
            내가 예민한 건지 헷갈릴 때
          </div>
          <p className="mb-4 mt-2 hidden max-w-xl text-xs font-semibold leading-5 text-bluegray sm:block sm:text-sm">
            친구한테 묻기 전 시비 정리 · 카톡 보내기 전에 한번 정리
          </p>
          <h1 className="max-w-2xl text-[2rem] font-extrabold leading-[1.22] tracking-normal text-ink sm:text-5xl lg:text-[3rem] lg:leading-[1.12]">
            누가 더 잘못했냐보다,
            <br />
            왜 꼬였는지부터 정리해요
          </h1>
          <p className="mt-5 max-w-xl text-base leading-6 text-bluegray sm:text-lg sm:leading-7 lg:text-base lg:leading-7">
            싸운 상황을 넣으면, 엇갈린 부분과 풀어갈 말을 차분히 정리해줘요.
          </p>
        </div>

        <div className="md:col-start-1 md:row-start-2 md:self-end">
          <p className="max-w-xl text-center text-xs font-semibold leading-5 text-bluegray sm:text-sm">
            혼자 볼지, 함께 볼지만 고르면 돼요.
          </p>
          <div className="mt-2.5 grid gap-2 sm:max-w-xl sm:grid-cols-2 sm:gap-3">
            <Link
              href="/solo"
              className="inline-flex min-h-[3.75rem] cursor-pointer items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3.5 text-center text-base font-semibold text-white shadow-soft transition duration-150 hover:-translate-y-0.5 hover:bg-coralDark hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            >
              <User size={20} aria-hidden="true" />
              혼자 시비 가리기
            </Link>
            <Link
              href="/duo"
              className="inline-flex min-h-[3.75rem] cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-card px-5 py-3.5 text-center text-base font-semibold text-ink shadow-soft transition duration-150 hover:-translate-y-0.5 hover:border-coral hover:bg-mint hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            >
              <DuoPeopleIcon />
              함께 시비 가리기
            </Link>
          </div>
        </div>

        <div className="rounded-lg border border-line bg-card p-4 shadow-soft md:col-start-2 md:row-start-1">
            <p className="text-sm font-bold text-coral">CB쌤의 시비 정리</p>
            <p className="mt-2 text-xl font-extrabold leading-snug sm:text-2xl lg:text-xl">
              “한쪽만의 잘못보다,
              <br />
              서로 다르게 받아들인 게 컸어요.”
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex flex-col rounded-lg bg-paper p-3">
                <p className="text-xs font-bold text-bluegray">시비 균형</p>
                <p className="mt-1 text-2xl font-extrabold">45 : 55</p>
                <div className="mt-3 flex h-3 overflow-hidden rounded-lg bg-ink/10">
                  <div className="h-full bg-mintStrong" style={{ width: "45%" }} />
                  <div className="h-full flex-1 bg-coral" />
                </div>
                <p className="mt-2 text-[11px] font-semibold leading-4 text-bluegray sm:text-xs sm:leading-5">
                  누가 이겼는지가 아니라, 어디서 엇갈렸는지 보여줘요.
                </p>
              </div>
              <div className="flex flex-col rounded-lg bg-warning p-3">
                <p className="text-xs font-bold text-bluegray">싸움 온도</p>
                <p className="mt-1 text-2xl font-extrabold">{fightTemperature}°C</p>
                <div className="mt-3 h-3 overflow-hidden rounded-lg bg-card/80 ring-1 ring-ink/10">
                  <div className="h-full rounded-lg" style={temperatureFillStyle} />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-semibold leading-none text-bluegray">
                  <span>0°C</span>
                  <span>100°C</span>
                </div>
                <p className="mt-2 text-xs font-bold leading-4 text-coralDark">
                  잠깐 식히기 구간
                </p>
              </div>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 md:col-start-2 md:row-start-2 md:gap-3">
            {highlights.map((item) => (
              <div key={item.label} className="flex gap-2.5 rounded-lg border border-line bg-card p-3 shadow-soft md:min-h-28 md:gap-3 md:p-3.5">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg md:h-9 md:w-9 ${item.tone}`}>
                  <item.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold md:text-base">{item.label}</p>
                  <p className="mt-0.5 text-sm leading-5 text-bluegray md:mt-1">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2.5 rounded-lg border border-mintStrong/20 bg-mint p-3 shadow-soft md:col-start-2 md:row-start-3 md:gap-3 md:p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-card text-ink md:h-9 md:w-9">
              <MessageCircle size={18} />
            </div>
            <div>
              <p className="text-sm font-bold md:text-base">지금 보내기 좋은 말</p>
              <p className="mt-0.5 text-sm leading-5 text-bluegray md:mt-1">상대가 받아들이기 쉬운 말로 바꿔줘요.</p>
            </div>
          </div>
      </section>
    </main>
  );
}
