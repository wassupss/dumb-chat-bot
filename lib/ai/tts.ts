import type { Language } from "@/types/chat";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(console.warn);
  }
  return audioCtx;
}

export async function speak(text: string, lang: Language): Promise<void> {
  const { getTtsClient } = await import("./worker-client");
  const client = await getTtsClient();
  const result = await client.synthesize({ text, language: lang });
  await playTts(result);
}

export async function playTts(audioData: { audio: Float32Array; sampleRate: number }): Promise<void> {
  const ctx = getAudioContext();
  const buffer = ctx.createBuffer(1, audioData.audio.length, audioData.sampleRate);
  buffer.getChannelData(0).set(audioData.audio);

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);

  return new Promise((resolve) => {
    source.addEventListener("ended", () => resolve());
    source.start();
  });
}
