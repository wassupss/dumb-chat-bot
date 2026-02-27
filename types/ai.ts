import type { Language } from "./chat";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GenerateRequest {
  messages: ChatMessage[];
  maxNewTokens?: number;
}

export interface GenerateResult {
  text: string;
  tokensGenerated: number;
}

export interface TranscriptResult {
  text: string;
  language: Language;
  confidence: number;
}

export interface TTSRequest {
  text: string;
  language: Language;
}

export interface SafetyResult {
  safe: boolean;
  category?: string;
  response?: string;
}

export interface ModelProgress {
  model: string;
  status: "loading" | "ready" | "failed";
  progress?: number;
  message?: string;
}
