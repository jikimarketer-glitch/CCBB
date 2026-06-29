export type CaseMode = "solo" | "duo";

export type ConflictCase = {
  id: string;
  mode: CaseMode;
  status?: "awaiting_counterpart" | "completed";
  participants?: {
    a?: {
      name: string;
    };
    b?: {
      name: string;
    };
  };
  inputData: Record<string, unknown>;
  aiResult?: SoloResult | DuoResult;
  createdAt?: unknown;
  completedAt?: unknown;
};

export type SoloResult = {
  mode: "solo";
  fightType: string[];
  oneLineSummary: string;
  comprehensiveAdvice: string;
  faultRatio: {
    me: number;
    other: number;
  };
  fightTemperature: number;
  whyEscalated: string;
  myResponsibility: string;
  otherResponsibility: string;
  misunderstandingPoint: string;
  avoidSaying: string[];
  messageSuggestions: {
    soft: string;
    short: string;
    firm: string;
  };
};

export type DuoResult = {
  mode: "duo";
  fightType: string[];
  coreSummary: string;
  comprehensiveAdvice: string;
  aFelt: string;
  bFelt: string;
  misunderstandings: {
    aMisunderstood: string;
    bMisunderstood: string;
  };
  faultRatio: {
    a: number;
    b: number;
  };
  fightTemperature: number;
  aShouldAdmit: string;
  bShouldAdmit: string;
  togetherMessage: string;
  avoidSaying: string[];
};
