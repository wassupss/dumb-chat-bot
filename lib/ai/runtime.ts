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
  return Math.max(1, (navigator.hardwareConcurrency ?? 2) - 1);
}
