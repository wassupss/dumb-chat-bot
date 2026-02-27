import type { GenerateRequest, GenerateResult } from "@/types/ai";
import { useModelStore } from "@/lib/stores/use-model-store";

let clientReady = false;

export async function generateText(req: GenerateRequest): Promise<GenerateResult> {
  const { setTextGenStatus } = useModelStore.getState();

  if (!clientReady) {
    setTextGenStatus("loading");
    try {
      const { getTextGenClient } = await import("./worker-client");
      const client = await getTextGenClient();
      await client.isReady();
      clientReady = true;
      setTextGenStatus("ready");
    } catch (err) {
      setTextGenStatus("failed");
      throw err;
    }
  }

  const { getTextGenClient } = await import("./worker-client");
  const client = await getTextGenClient();
  return client.generate(req);
}
