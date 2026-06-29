import type { ConflictCase } from "@/types/case";

const globalForCases = globalThis as typeof globalThis & {
  ccbbCases?: Map<string, ConflictCase>;
};

const cases = globalForCases.ccbbCases ?? new Map<string, ConflictCase>();
globalForCases.ccbbCases = cases;

export function createCaseId() {
  return `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function saveLocalCase(caseData: ConflictCase) {
  cases.set(caseData.id, caseData);
}

export function updateLocalCase(id: string, updates: Partial<ConflictCase>) {
  const current = cases.get(id);

  if (!current) {
    return null;
  }

  const next = { ...current, ...updates };
  cases.set(id, next);
  return next;
}

export function getLocalCase(id: string) {
  return cases.get(id) ?? null;
}
