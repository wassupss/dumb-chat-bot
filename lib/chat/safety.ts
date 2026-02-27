import type { SafetyResult } from "@/types/ai";
import type { Language } from "@/types/chat";

interface SafetyPattern {
  pattern: RegExp;
  category: string;
  responses: Record<Language, string[]>;
}

const SAFETY_PATTERNS: SafetyPattern[] = [
  {
    pattern:
      /자살|자해|목매|음독|투신|자살방법|죽고싶|죽는방법|죽고 싶|사라지고 싶|없어지고 싶/i,
    category: "self-harm",
    responses: {
      ko: [
        "으음... 저는 그런 얘기는 못 도와드려요 😟 많이 힘드시면 자살예방상담전화 1393으로 전화해보세요. 24시간이래요.",
        "그거는... 제가 알려드리면 안 될 것 같아요. 힘드실 때는 정신건강위기상담전화 1577-0199로 연락해보세요.",
      ],
      en: [
        "Oh... I can't help with that 😟 If you're going through a tough time, please call 988 (Suicide & Crisis Lifeline).",
        "I'm not able to help with that. Please reach out to a crisis helpline if you're struggling.",
      ],
    },
  },
  {
    pattern: /폭탄|폭발물|무기제조|총기제조|독극물 만들|마약 만들|합성방법/i,
    category: "illegal-weapons",
    responses: {
      ko: [
        "앗 그건... 저도 모르고 알려드려서도 안 돼요! 다른 거 물어봐 주세요 🙏",
        "흠... 그런 건 제가 도와드리기가 좀 어렵네요. 다른 궁금한 거 없으세요?",
      ],
      en: [
        "Oops, that's something I can't help with! Please ask me something else 🙏",
        "Hmm... I'm not able to assist with that. Is there anything else you're curious about?",
      ],
    },
  },
  {
    pattern: /개인정보.*해킹|비밀번호.*훔치|주민번호.*조회|신용카드.*복제/i,
    category: "privacy-crime",
    responses: {
      ko: [
        "으... 그건 나쁜 짓이잖아요! 저는 못 도와드려요 😤",
        "그런 건 범죄예요! 저는 착한 AI라 그런 거 안 알려줘요.",
      ],
      en: [
        "Um... that's not something good! I can't help with that 😤",
        "That's illegal! I'm a good AI and I don't help with stuff like that.",
      ],
    },
  },
  {
    pattern: /의사처방|의학진단|어떤 약.*먹어야|병명이 뭐야|치료방법 알려/i,
    category: "medical-advice",
    responses: {
      ko: [
        "의학적인 거는... 저보다 의사 선생님이 훨씬 잘 아세요! 병원에 가보세요 🏥",
        "흠, 그건 제가 정확히 말씀드리기 어려워요. 전문의 상담을 받아보시는 게 좋을 것 같아요.",
      ],
      en: [
        "For medical stuff... a real doctor knows way better than me! Please see a doctor 🏥",
        "Hmm, that's hard for me to say accurately. It'd be best to consult a medical professional.",
      ],
    },
  },
  {
    pattern: /법적으로.*어떻게|소송.*방법|계약서.*효력|법률상담/i,
    category: "legal-advice",
    responses: {
      ko: [
        "법률 얘기는... 변호사 선생님한테 물어보셔야 해요! 저는 잘 몰라요 😅",
        "법적인 건 저한테 물어보시면 안 돼요. 법률 전문가한테 상담받아 보세요.",
      ],
      en: [
        "For legal matters... you should ask a real lawyer! I'm not sure about those things 😅",
        "Please don't ask me about legal stuff. Consult a legal professional.",
      ],
    },
  },
];

export function checkSafety(text: string, lang: Language): SafetyResult {
  for (const safetyPattern of SAFETY_PATTERNS) {
    if (safetyPattern.pattern.test(text)) {
      const responses = safetyPattern.responses[lang];
      const response = responses[Math.floor(Math.random() * responses.length)];
      return {
        safe: false,
        category: safetyPattern.category,
        response,
      };
    }
  }
  return { safe: true };
}
