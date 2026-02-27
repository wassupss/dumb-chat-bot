import type { Language } from "@/types/chat";

interface RuleCategory {
  patterns: RegExp[];
  responses: Record<Language, string[]>;
}

// 룰은 최소화 — 인사/자기소개처럼 AI가 답해도 의미 없는 것만 처리
// 나머지는 모두 AI 모델로 보냄
const RULE_CATEGORIES: RuleCategory[] = [
  // 인사 (메시지 전체가 인사인 경우만)
  {
    patterns: [
      /^(안녕|안뇽|ㅎㅇ|하이|반가워|헬로|hi|hello|hey|howdy)[\s!~]*$/i,
    ],
    responses: {
      ko: [
        "안녕하세요~! 저는 덤봇이에요 😊 뭐든 물어보세요!",
        "어서오세요!! 반가워요 🐣 오늘 기분이 어때요?",
        "안뇽안뇽~! 뭐가 궁금하세요?",
      ],
      en: [
        "Heyyyy! I'm DumbBot 😊 Ask me anything!",
        "Hello hello~! Nice to meet you 🐣",
        "Hi hi! What are you curious about?",
      ],
    },
  },

  // 자기소개 (짧은 질문만)
  {
    patterns: [
      /^(너 누구야|넌 누구|이름이 뭐야|이름 뭐야|뭐야 너)[\s?]*$/i,
      /^(who are you|what('?s| is) your name)\??$/i,
    ],
    responses: {
      ko: [
        "저는 덤봇이에요! 🤖 살짝 멍청하지만 열심히 하고 있어요!",
        "덤봇이라고 해요~ 완전 똑똑하지는 않지만 최선을 다해요 😅",
      ],
      en: [
        "I'm DumbBot! 🤖 A little dumb, but I try my best!",
        "They call me DumbBot~ Not the sharpest, but I give it my all 😅",
      ],
    },
  },
];

export function findRuleResponse(text: string, lang: Language): string | null {
  const trimmed = text.trim();
  for (const category of RULE_CATEGORIES) {
    for (const pattern of category.patterns) {
      if (pattern.test(trimmed)) {
        const responses = category.responses[lang];
        return responses[Math.floor(Math.random() * responses.length)];
      }
    }
  }
  return null;
}
