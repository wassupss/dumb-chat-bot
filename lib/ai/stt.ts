interface SttOptions {
  onTranscript: (text: string) => void;
  onStop: () => void;
}

let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];

export async function startStt(options: SttOptions): Promise<void> {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  audioChunks = [];

  mediaRecorder = new MediaRecorder(stream);

  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) {
      audioChunks.push(e.data);
    }
  };

  mediaRecorder.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop());
    options.onStop();

    if (audioChunks.length === 0) return;

    try {
      const blob = new Blob(audioChunks, { type: "audio/webm" });
      const arrayBuffer = await blob.arrayBuffer();

      // Decode audio to Float32Array
      const tempCtx = new AudioContext({ sampleRate: 16000 });
      const decodedAudio = await tempCtx.decodeAudioData(arrayBuffer);
      const float32 = decodedAudio.getChannelData(0);
      await tempCtx.close();

      // Send to STT worker
      const { getSttClient } = await import("./worker-client");
      const client = await getSttClient();
      const result = await client.transcribe(float32);

      if (result.text) {
        options.onTranscript(result.text);
      }
    } catch (err) {
      console.warn("STT error:", err);
    }

    audioChunks = [];
  };

  mediaRecorder.start();
}

export function stopStt(): void {
  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
  }
}
