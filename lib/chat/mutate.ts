import type { Language } from "@/types/chat";

const KO_FILLERS = ["음...", "그러니까...", "어...", "흠...", "아...", "저기..."];
const EN_FILLERS = ["Hmm...", "Well...", "Um...", "So...", "Like...", "Uh..."];

const KO_RANDOM_ENDINGS = [
  "맞죠?",
  "그렇죠?",
  "어쩌면요.",
  "모르겠어요.",
  "맞는 것 같아요.",
  "그런 거 같아요.",
];
const EN_RANDOM_ENDINGS = [
  "right?",
  "I think?",
  "maybe?",
  "or something?",
  "probably?",
  "idk though",
];

const RANDOM_TANGENTS_KO = [
  " 아, 그리고 갑자기 생각났는데 고양이 귀엽지 않아요?",
  " 저 요즘 숫자 세는 게 재미있어요. 1, 2, 3...",
  " 참고로 저 오늘 기분 좋아요!",
  "",
  "",
  "",
  "",
];

const RANDOM_TANGENTS_EN = [
  " Also, random thought, but aren't cats cute?",
  " I've been really into counting numbers lately. 1, 2, 3...",
  " By the way I'm in a good mood today!",
  "",
  "",
  "",
  "",
];

export function mutateToDumb(text: string, lang: Language): string {
  let result = text;

  // 확률적으로 filler 추가 (40%)
  if (Math.random() < 0.4) {
    const fillers = lang === "ko" ? KO_FILLERS : EN_FILLERS;
    const filler = fillers[Math.floor(Math.random() * fillers.length)];
    result = filler + " " + result;
  }

  // 확률적으로 랜덤 엉뚱한 문장 추가 (15%)
  if (Math.random() < 0.15) {
    const tangents = lang === "ko" ? RANDOM_TANGENTS_KO : RANDOM_TANGENTS_EN;
    const tangent = tangents[Math.floor(Math.random() * tangents.length)];
    result += tangent;
  }

  // 확률적으로 끝맺음말 교체 (25%)
  if (Math.random() < 0.25) {
    const endings = lang === "ko" ? KO_RANDOM_ENDINGS : EN_RANDOM_ENDINGS;
    const ending = endings[Math.floor(Math.random() * endings.length)];
    // 마지막 문장부호 앞에 삽입
    result = result.replace(/([.!?])$/, ` ${ending}$1`);
    if (!result.match(/[.!?]$/)) {
      result += " " + ending;
    }
  }

  return result;
}

export function applyMutation(text: string, lang: Language): string {
  return mutateToDumb(text, lang);
}
