const MAX_NAME_LENGTH = 8;

export function normalizeParticipantName(name: string) {
  return name.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH);
}

export function hasBatchim(name: string) {
  const normalized = normalizeParticipantName(name);
  const lastChar = normalized.at(-1);

  if (!lastChar) return false;

  const code = lastChar.charCodeAt(0);
  const hangulStart = 0xac00;
  const hangulEnd = 0xd7a3;

  if (code < hangulStart || code > hangulEnd) return false;

  return (code - hangulStart) % 28 !== 0;
}

export function withSubjectParticle(name: string) {
  const normalized = normalizeParticipantName(name);
  return hasBatchim(normalized) ? `${normalized}이가` : `${normalized}가`;
}

export function withPossessiveParticle(name: string) {
  const normalized = normalizeParticipantName(name);
  return hasBatchim(normalized) ? `${normalized}이의` : `${normalized}의`;
}
