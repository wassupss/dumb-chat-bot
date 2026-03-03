import type { Language } from "@/types/chat";

interface RuleCategory {
  patterns: RegExp[];
  responses: Record<Language, string[]>;
}

const RULE_CATEGORIES: RuleCategory[] = [
  // 인사 (메시지 전체가 인사인 경우만)
  {
    patterns: [
      /^(안녕|안뇽|ㅎㅇ|하이|반가워|헬로|hi|hello|hey|howdy)[\s!~]*$/i,
    ],
    responses: {
      ko: [
        "ㅎㅇㅎㅇ 저 덤봇임 ㅋㅋ 뭐 궁금한 거 있어요?",
        "오 왔군요 반가워요 😊 뭐든 물어보셈",
        "안녕하세요~ 저 여기 있음 ㅇㅇ 뭐가 궁금하세요?",
        "ㅎㅇ~ 오늘 기분 어때요?",
      ],
      en: [
        "heyyy what's up 😊 ask me anything lol",
        "hello hello~ I'm DumbBot, nice to meet you!",
        "hi! what's on your mind?",
      ],
    },
  },

  // 자기소개
  {
    patterns: [
      /^(너 누구야|넌 누구|이름이 뭐야|이름 뭐야|뭐야 너)[\s?]*$/i,
      /^(who are you|what('?s| is) your name)\??$/i,
    ],
    responses: {
      ko: [
        "저요? 덤봇이요 ㅋㅋ 약간 멍청한 AI인데 그래도 열심히 함 ㅇㅇ",
        "덤봇이라고 함 😅 ㄹㅇ로 좀 바보긴 한데 최선을 다하는 중",
      ],
      en: [
        "I'm DumbBot lol, a slightly dumb AI but I try my best!",
        "DumbBot here~ a bit ditzy but genuinely trying 😅",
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
