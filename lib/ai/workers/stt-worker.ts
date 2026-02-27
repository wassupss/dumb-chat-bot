/// <reference lib="webworker" />
import * as Comlink from "comlink";
import { pipeline, env } from "@huggingface/transformers";
import type { TranscriptResult } from "@/types/ai";
import { MODELS } from "@/config/models";
import { getNumThreads } from "../runtime";

if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = getNumThreads();
}

type AsrPipeline = (
  audio: Float32Array,
  opts: Record<string, unknown>
) => Promise<{ text: string }>;

let transcriber: AsrPipeline | null = null;

const api = {
  async load(): Promise<void> {
    if (transcriber) return;
    const pipe = await pipeline("automatic-speech-recognition", MODELS.STT, {
      dtype: "q8",
    });
    transcriber = pipe as unknown as AsrPipeline;
  },

  async transcribe(audioData: Float32Array): Promise<TranscriptResult> {
    if (!transcriber) await api.load();
    if (!transcriber) throw new Error("Transcriber not initialized");

    const output = await transcriber(audioData, {
      language: "auto",
      task: "transcribe",
    });

    const text = output.text.trim();
    const koChars = (text.match(/[\uAC00-\uD7A3]/g) ?? []).length;
    const language = koChars / Math.max(text.length, 1) >= 0.3 ? "ko" : "en";

    return { text, language, confidence: 1.0 };
  },

  async isReady(): Promise<boolean> {
    return transcriber !== null;
  },
};

Comlink.expose(api);

export type SttWorkerApi = typeof api;
