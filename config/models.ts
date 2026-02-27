export const MODELS = {
  TEXT_GEN: "onnx-community/Qwen2.5-0.5B-Instruct",
  STT: "onnx-community/whisper-tiny",
  TTS_KO: "facebook/mms-tts-kor",
  TTS_EN: "facebook/mms-tts-eng",
} as const;

export type ModelKey = keyof typeof MODELS;
