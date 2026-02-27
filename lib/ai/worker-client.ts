import * as Comlink from "comlink";
import type { TextGenWorkerApi } from "./workers/text-gen-worker";
import type { SttWorkerApi } from "./workers/stt-worker";
import type { TtsWorkerApi } from "./workers/tts-worker";
import type { GenerateRequest, GenerateResult, TTSRequest } from "@/types/ai";
import type { Language } from "@/types/chat";

let textGenWorker: Worker | null = null;
let sttWorker: Worker | null = null;
let ttsWorker: Worker | null = null;

let textGenClient: Comlink.Remote<TextGenWorkerApi> | null = null;
let sttClient: Comlink.Remote<SttWorkerApi> | null = null;
let ttsClient: Comlink.Remote<TtsWorkerApi> | null = null;

export async function getTextGenClient(): Promise<{
  load: (onProgress?: (progress: number) => void) => Promise<void>;
  generate: (req: GenerateRequest) => Promise<GenerateResult>;
  isReady: () => Promise<boolean>;
}> {
  if (!textGenClient) {
    textGenWorker = new Worker(
      new URL("./workers/text-gen-worker.ts", import.meta.url),
      { type: "module" }
    );
    textGenClient = Comlink.wrap<TextGenWorkerApi>(textGenWorker);
  }
  // Comlink Remote 타입을 명시적 인터페이스로 캐스팅 (콜백 파라미터 포함)
  return textGenClient as unknown as {
    load: (onProgress?: (progress: number) => void) => Promise<void>;
    generate: (req: GenerateRequest) => Promise<GenerateResult>;
    isReady: () => Promise<boolean>;
  };
}

export async function getSttClient(): Promise<{
  transcribe: (audio: Float32Array) => Promise<{ text: string; language: Language; confidence: number }>;
  isReady: () => Promise<boolean>;
}> {
  if (!sttClient) {
    sttWorker = new Worker(
      new URL("./workers/stt-worker.ts", import.meta.url),
      { type: "module" }
    );
    sttClient = Comlink.wrap<SttWorkerApi>(sttWorker);
  }
  return sttClient;
}

export async function getTtsClient(): Promise<{
  synthesize: (req: TTSRequest) => Promise<{ audio: Float32Array; sampleRate: number }>;
  isReady: (language: Language) => Promise<boolean>;
}> {
  if (!ttsClient) {
    ttsWorker = new Worker(
      new URL("./workers/tts-worker.ts", import.meta.url),
      { type: "module" }
    );
    ttsClient = Comlink.wrap<TtsWorkerApi>(ttsWorker);
  }
  return ttsClient;
}

export function terminateAllWorkers(): void {
  textGenWorker?.terminate();
  sttWorker?.terminate();
  ttsWorker?.terminate();
  textGenClient = null;
  sttClient = null;
  ttsClient = null;
  textGenWorker = null;
  sttWorker = null;
  ttsWorker = null;
}
