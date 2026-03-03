/// <reference lib="webworker" />
import * as Comlink from "comlink";
import { pipeline, env } from "@huggingface/transformers";
import type { GenerateRequest, GenerateResult, ChatMessage } from "@/types/ai";
import { MODELS } from "@/config/models";
import { detectBackend, getNumThreads, isMobileDevice, getModelDtype } from "../runtime";

if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = getNumThreads();
}

type ChatPipeline = (
  messages: ChatMessage[],
  opts: Record<string, unknown>
) => Promise<Array<{ generated_text: ChatMessage[] }>>;

type ProgressCallback = (progress: number) => void;

let generator: ChatPipeline | null = null;
let loadPromise: Promise<void> | null = null;

/** 기기에 맞는 모델 ID 반환 */
function selectModel(): string {
  return isMobileDevice() ? MODELS.TEXT_GEN_MOBILE : MODELS.TEXT_GEN_DESKTOP;
}

const api = {
  async load(onProgress?: ProgressCallback): Promise<void> {
    if (generator) return;
    if (!loadPromise) {
      loadPromise = (async () => {
        const backend = await detectBackend();
        const device = backend === "webgpu" ? "webgpu" : "wasm";
        const dtype = getModelDtype(backend);
        const modelId = selectModel();

        try {
          const pipe = await pipeline("text-generation", modelId, {
            device,
            dtype,
            progress_callback: (info: { status: string; progress?: number }) => {
              if (info.status === "progress" && info.progress !== undefined) {
                onProgress?.(Math.round(info.progress));
              }
            },
          });
          generator = pipe as unknown as ChatPipeline;
        } catch (primaryErr) {
          // 모바일에서 1차 모델 실패 시 → 더 작은 모델로 재시도
          if (modelId !== MODELS.TEXT_GEN_MOBILE) {
            console.warn("Primary model failed, falling back to mobile model:", primaryErr);
            const fallbackPipe = await pipeline("text-generation", MODELS.TEXT_GEN_MOBILE, {
              device: "wasm",
              dtype: "q4",
              progress_callback: (info: { status: string; progress?: number }) => {
                if (info.status === "progress" && info.progress !== undefined) {
                  onProgress?.(Math.round(info.progress));
                }
              },
            });
            generator = fallbackPipe as unknown as ChatPipeline;
          } else {
            throw primaryErr;
          }
        }
      })();
    }
    await loadPromise;
  },

  async generate(req: GenerateRequest): Promise<GenerateResult> {
    if (!generator) await api.load();
    if (!generator) throw new Error("Generator not initialized");

    const output = await generator(req.messages, {
      max_new_tokens: req.maxNewTokens ?? 80,
      do_sample: false,
      repetition_penalty: 1.3,   // 반복 루프 방지
      no_repeat_ngram_size: 3,   // 3-gram 반복 금지
    });

    const msgs = output[0]?.generated_text;
    const lastMsg = Array.isArray(msgs) ? msgs[msgs.length - 1] : null;
    const text = lastMsg?.content ?? "";

    return { text: text.trim(), tokensGenerated: text.split(" ").length };
  },

  async isReady(): Promise<boolean> {
    return generator !== null;
  },
};

Comlink.expose(api);

export type TextGenWorkerApi = typeof api;
