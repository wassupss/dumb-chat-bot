import type { Message, Language } from "@/types/chat";
import type { ChatMessage } from "@/types/ai";
import { detectLanguage } from "./language";
import { checkSafety } from "./safety";
import { findRuleResponse } from "./rules";
import { applyMutation } from "./mutate";
import { buildMessages } from "./prompts";

const FALLBACK_RESPONSES_KO = [
  "음... 잘 모르겠어요 😅 다시 말씀해주시겠어요?",
  "그게 뭔지 잘... 더 쉽게 설명해주실 수 있어요?",
  "흠, 그건 좀 어렵네요. 다른 거 물어봐요!",
  "저도 그게 궁금하네요 🤔 같이 모르는 사이가 됐어요!",
  "어... 좋은 질문인데 답을 모르겠어요 ㅠㅠ",
];

const FALLBACK_RESPONSES_EN = [
  "Hmm... I'm not sure 😅 Could you ask again?",
  "I'm not sure what that means... Could you explain more simply?",
  "Hmm, that's a bit hard for me. Ask me something else!",
  "I'm curious about that too 🤔 Looks like we're both clueless!",
  "Um... great question but I don't know the answer ㅠㅠ",
];

export type GenerateFn = (messages: ChatMessage[]) => Promise<string>;

export interface EngineOptions {
  fallbackAiEnabled: boolean;
  generateFn?: GenerateFn;
}

export async function processMessage(
  userText: string,
  history: Message[],
  options: EngineOptions
): Promise<{ text: string; language: Language }> {
  const lang = detectLanguage(userText);

  // 1. Safety check
  const safety = checkSafety(userText, lang);
  if (!safety.safe && safety.response) {
    return { text: safety.response, language: lang };
  }

  // 2. Rule-based (인사 등 짧은 패턴만)
  const ruleResponse = findRuleResponse(userText, lang);
  if (ruleResponse) {
    return { text: applyMutation(ruleResponse, lang), language: lang };
  }

  // 3. AI
  if (options.fallbackAiEnabled && options.generateFn) {
    try {
      const messages = buildMessages(history, userText);
      const rawText = await options.generateFn(messages);

      // 혹시 남아있는 stop 토큰 제거
      const cutAt = (s: string, marker: string) => {
        const idx = s.indexOf(marker);
        return idx >= 0 ? s.slice(0, idx) : s;
      };
      const aiText = cutAt(cutAt(rawText, "<|im_end|>"), "<|im_start|>").trim();

      if (aiText) {
        return { text: aiText, language: lang };
      }
    } catch (err) {
      console.warn("AI fallback failed:", err);
    }
  }

  // 4. 기본 fallback
  const fallbacks = lang === "ko" ? FALLBACK_RESPONSES_KO : FALLBACK_RESPONSES_EN;
  const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];
  return { text: fallback, language: lang };
}
