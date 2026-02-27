import type { Language } from "@/types/chat";

const KO_REGEX = /[\uAC00-\uD7A3]/g;

export function detectLanguage(text: string): Language {
  if (!text || text.trim().length === 0) return "ko";
  const koMatches = text.match(KO_REGEX) ?? [];
  const koRatio = koMatches.length / text.replace(/\s/g, "").length;
  return koRatio >= 0.3 ? "ko" : "en";
}

export function isKorean(text: string): boolean {
  return detectLanguage(text) === "ko";
}
