import type { Message } from "@/types/chat";
import type { ChatMessage } from "@/types/ai";

const SYSTEM = `너는 덤봇이야. 질문에 정확하고 짧게 답해.

규칙:
- 반드시 질문에 맞는 내용으로 답할 것.
- 1~2 문장으로 짧게.
- 한국어 질문엔 한국어로, 영어 질문엔 영어로.
- 말투는 친근하고 캐주얼하게 (ㅋㅋ, ㄹㅇ, ~임, ~거든요 등 사용 가능).`;

export function buildMessages(history: Message[], userText: string): ChatMessage[] {
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM },
  ];

  for (const msg of history.slice(-4)) {
    messages.push({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    });
  }

  messages.push({ role: "user", content: userText });
  return messages;
}
