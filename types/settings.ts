export type ModelStatus = "idle" | "loading" | "ready" | "failed";

export type LanguageMode = "auto" | "ko" | "en";

export interface AppSettings {
  languageMode: LanguageMode;
  autoTts: boolean;
  sttEnabled: boolean;
  ttsEnabled: boolean;
  fallbackAiEnabled: boolean;
  theme: "light" | "dark" | "system";
}

export const DEFAULT_SETTINGS: AppSettings = {
  languageMode: "auto",
  autoTts: false,
  sttEnabled: true,
  ttsEnabled: true,
  fallbackAiEnabled: true,
  theme: "system",
};
