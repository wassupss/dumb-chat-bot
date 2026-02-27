/// <reference lib="webworker" />
import * as Comlink from "comlink";
import { pipeline, env } from "@huggingface/transformers";
import type { TTSRequest } from "@/types/ai";
import { MODELS } from "@/config/models";
import { getNumThreads } from "../runtime";

if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = getNumThreads();
}

type TtsPipeline = (text: string) => Promise<{ audio: Float32Array; sampling_rate: number }>;

let ttsKo: TtsPipeline | null = null;
let ttsEn: TtsPipeline | null = null;

const api = {
  async load(language: "ko" | "en"): Promise<void> {
    if (language === "ko" && !ttsKo) {
      const pipe = await pipeline("text-to-speech", MODELS.TTS_KO);
      ttsKo = pipe as unknown as TtsPipeline;
    } else if (language === "en" && !ttsEn) {
      const pipe = await pipeline("text-to-speech", MODELS.TTS_EN);
      ttsEn = pipe as unknown as TtsPipeline;
    }
  },

  async synthesize(req: TTSRequest): Promise<{ audio: Float32Array; sampleRate: number }> {
    const lang = req.language;
    if (lang === "ko" && !ttsKo) await api.load("ko");
    if (lang === "en" && !ttsEn) await api.load("en");

    const tts = lang === "ko" ? ttsKo : ttsEn;
    if (!tts) throw new Error("TTS not initialized");

    const output = await tts(req.text);
    return {
      audio: output.audio,
      sampleRate: output.sampling_rate,
    };
  },

  async isReady(language: "ko" | "en"): Promise<boolean> {
    return language === "ko" ? ttsKo !== null : ttsEn !== null;
  },
};

Comlink.expose(api);

export type TtsWorkerApi = typeof api;
