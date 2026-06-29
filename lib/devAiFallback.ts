import type { CaseMode, DuoResult, SoloResult } from "@/types/case";

function value(inputData: Record<string, unknown>, key: string) {
  return String(inputData[key] || "").trim();
}

export function generateDevAiFallback(mode: CaseMode, inputData: Record<string, unknown>): SoloResult | DuoResult {
  if (mode === "solo") {
    return {
      mode: "solo",
      fightType: ["말투 충돌형", "서운함 누적형"],
      oneLineSummary: "이 싸움은 잘못보다 오해와 말투가 더 크게 작용한 케이스예요.",
      comprehensiveAdvice:
        "CB쌤이 보기엔 이번 일은 한 번의 말다툼이라기보다, 반복된 서운함이 제대로 정리되지 않은 상태에서 터진 쪽에 가까워요. 지금 바로 누가 더 잘못했는지 결론부터 내리면 상대는 방어적으로 굳고, 나는 더 억울해질 가능성이 큽니다. 먼저 내가 진짜로 바라는 것이 사과인지, 재발 방지인지, 내 감정을 알아주는 것인지 분리해서 말해보는 게 좋아요. 상대에게는 '네가 틀렸다'보다 '나는 이 부분이 반복될까 봐 불안했다'처럼 관계를 이어가기 위한 요청으로 전달하는 편이 낫습니다. 같은 일이 다시 생길 때는 늦는 상황을 미리 알려주기, 감정이 올라오면 10분 뒤에 답하기처럼 작고 확인 가능한 약속을 정해보세요.",
      faultRatio: {
        me: 45,
        other: 55,
      },
      fightTemperature: 72,
      whyEscalated: "상대의 행동에 대한 서운함이 쌓인 상태에서 대화가 시작됐고, 서로 방어적으로 받아들이며 말의 온도가 빠르게 올라간 것으로 보여요.",
      myResponsibility: "내 감정을 설명하기보다 상대를 단정하는 말로 시작했다면, 상대가 방어적으로 반응했을 가능성이 있어요.",
      otherResponsibility: "상대도 내 감정을 먼저 확인하기보다 말투를 문제 삼으며 대화의 초점이 흐려졌을 수 있어요.",
      misunderstandingPoint: "나는 반복되는 행동에 대한 서운함을 말하고 싶었고, 상대는 자신이 공격받는다고 느낀 지점이 엇갈린 것으로 보여요.",
      avoidSaying: ["너는 맨날 그래", "내가 예민한 거야?", "됐어, 말해봤자 똑같아"],
      messageSuggestions: {
        soft: "아까는 내가 서운한 마음이 커서 말이 세게 나간 것 같아. 네 입장도 듣고 싶고, 나도 왜 속상했는지 차분히 말해보고 싶어.",
        short: "아까 말투가 세졌던 건 미안해. 그래도 내가 서운했던 부분은 같이 얘기해보고 싶어.",
        firm: "내가 말한 방식은 미안하지만, 반복되면서 서운했던 건 사실이야. 서로 탓하기보다 어떻게 하면 덜 상처받을지 얘기해보자.",
      },
    };
  }

  const aName = value(inputData, "aName") || "먼저 작성한 쪽";
  const bName = value(inputData, "bName") || "나중에 작성한 쪽";

  return {
    mode: "duo",
    fightType: ["입장 차이형", "말투 충돌형"],
    coreSummary: `${aName}와 ${bName} 모두 맞는 말을 했지만, 서로 듣기 어렵게 전달된 케이스예요.`,
    comprehensiveAdvice:
      `CB쌤이 보기엔 ${aName}와 ${bName}의 문제는 마음이 없는 쪽을 찾는 싸움이라기보다, 각자 중요하게 여긴 기준이 서로에게 충분히 설명되지 않은 데서 커진 갈등에 가까워요. ${aName}는 서운했던 이유를 비난이 아니라 기대와 필요의 언어로 말하고, ${bName}는 억울했던 사정을 설명하기 전에 상대가 느낀 감정을 먼저 인정해주는 순서가 필요해 보여요. 다음 대화에서는 바로 결론을 내리기보다 '내가 들은 너의 핵심은 이거 맞아?'처럼 서로의 말을 한 번씩 확인하고 넘어가면 감정 소모를 줄일 수 있습니다. 관계를 이어가고 싶다면 사과와 요청을 분리해서, 미안한 부분은 짧게 인정하고 앞으로 바라는 행동은 구체적으로 정하는 게 좋아요. 같은 갈등이 반복된다면 그때마다 참거나 터뜨리기보다, 감정이 3 이상 올라왔을 때 잠깐 멈추고 다시 말하기 같은 둘만의 규칙을 만들어보세요.`,
    aFelt: `${aName}는 자신의 감정이나 기대가 충분히 존중받지 못했다고 느꼈을 가능성이 있어요.`,
    bFelt: `${bName}는 자신의 사정이 설명되기 전에 비난받는다고 느꼈을 가능성이 있어요.`,
    misunderstandings: {
      aMisunderstood: `${aName}는 상대의 상황 설명을 핑계처럼 받아들였을 수 있어요.`,
      bMisunderstood: `${bName}는 상대의 서운함 표현을 공격으로 받아들였을 수 있어요.`,
    },
    faultRatio: {
      a: 50,
      b: 50,
    },
    fightTemperature: 74,
    aShouldAdmit: "상대의 사정을 듣기 전에 감정이 먼저 올라온 부분은 돌아볼 필요가 있어요.",
    bShouldAdmit: "상대가 느낀 서운함을 말투 문제로만 넘긴 부분은 돌아볼 필요가 있어요.",
    togetherMessage: "우리 둘 다 기분이 상한 상태에서 말이 세졌던 것 같아. 누가 더 잘못했는지보다, 서로 어떤 부분이 서운했는지 차분히 얘기해보자.",
    avoidSaying: ["네가 먼저 그랬잖아", "그게 그렇게 화낼 일이야?", "말해봤자 이해 못 하잖아"],
  };
}
