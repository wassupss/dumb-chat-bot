export type Backend = "webgpu" | "wasm";

export async function detectBackend(): Promise<Backend> {
  if (typeof navigator === "undefined") return "wasm";

  if ("gpu" in navigator) {
    try {
      const adapter = await (navigator as unknown as { gpu: { requestAdapter(): Promise<unknown> } }).gpu.requestAdapter();
      if (adapter) return "webgpu";
    } catch {
      // WebGPU not available
    }
  }
  return "wasm";
}

export function hasSharedArrayBuffer(): boolean {
  return typeof SharedArrayBuffer !== "undefined";
}

export function getNumThreads(): number {
  if (!hasSharedArrayBuffer()) return 1;
  // 모바일은 스레드 수 제한 (메모리 압박 완화)
  if (isMobileDevice()) return 1;
  return Math.max(1, (navigator.hardwareConcurrency ?? 2) - 1);
}

/** 모바일 기기 감지 (UA + 화면 크기 이중 체크) */
export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(ua);
  // 터치 스크린 + 좁은 화면이면 모바일로 간주
  // typeof window 대신 globalThis를 사용: webpack이 typeof window를 true로 치환해
  // Web Worker에서 window.innerWidth 접근 시 ReferenceError가 발생하는 버그 방지
  const g = globalThis as Record<string, unknown>;
  const isSmallScreen =
    typeof g["innerWidth"] === "number" &&
    (g["innerWidth"] as number) <= 768 &&
    "ontouchstart" in globalThis;
  return isMobileUA || isSmallScreen;
}

/**
 * 기기별 적합 dtype 선택
 * - 모바일 WASM: q4 (가장 작음)
 * - 데스크탑 WASM: q4
 * - WebGPU: q4f16 (속도↑)
 */
type ModelDtype = "q4f16" | "q4";

export function getModelDtype(backend: Backend): ModelDtype {
  if (backend === "webgpu") return "q4f16";
  return "q4";
}
