export const MODELS = {
  // 데스크탑: Qwen2.5-0.5B (~300MB q4) — 품질 우선
  TEXT_GEN_DESKTOP: "onnx-community/Qwen2.5-0.5B-Instruct",
  // 모바일: SmolLM2-135M (~150MB q4) — 모바일 특화 경량 모델
  TEXT_GEN_MOBILE: "HuggingFaceTB/SmolLM2-135M-Instruct",
  STT: "onnx-community/whisper-tiny",
  TTS_KO: "facebook/mms-tts-kor",
  TTS_EN: "facebook/mms-tts-eng",
} as const;

export type ModelKey = keyof typeof MODELS;
