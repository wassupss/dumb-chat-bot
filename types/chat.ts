export type MessageRole = "user" | "assistant";

export type Language = "ko" | "en";

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  language: Language;
}

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}
