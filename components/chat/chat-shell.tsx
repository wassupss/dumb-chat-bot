"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Menu, X } from "lucide-react";
import * as Comlink from "comlink";
import { useChatStore } from "@/lib/stores/use-chat-store";
import { useSettingsStore } from "@/lib/stores/use-settings-store";
import { useModelStore } from "@/lib/stores/use-model-store";
import { SessionSidebar } from "./session-sidebar";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { StatusBar } from "./status-bar";
import { VoiceControls } from "./voice-controls";
import { processMessage } from "@/lib/chat/engine";
import type { Language } from "@/types/chat";
import type { ChatMessage } from "@/types/ai";

export function ChatShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const { init: initChat, addMessage, setTyping, activeSession } = useChatStore();
  const { init: initSettings, fallbackAiEnabled, autoTts, ttsEnabled } = useSettingsStore();
  const { setWebGpu, setTextGenStatus, setDownloadProgress, setIsMobile } = useModelStore();

  const generateFnRef = useRef<((messages: ChatMessage[]) => Promise<string>) | undefined>(undefined);
  const ttsPlayRef = useRef<((text: string, lang: Language) => Promise<void>) | undefined>(undefined);
  // 로드 중복 방지
  const loadingRef = useRef(false);

  const startModelLoad = useCallback(async () => {
    if (generateFnRef.current || loadingRef.current || !fallbackAiEnabled) return;
    loadingRef.current = true;
    setTextGenStatus("loading");
    try {
      const { getTextGenClient } = await import("@/lib/ai/worker-client");
      const client = await getTextGenClient();

      // Comlink.proxy로 progress 콜백을 Worker 경계 너머로 전달
      await client.load(
        Comlink.proxy((progress: number) => {
          setDownloadProgress(progress);
        })
      );

      generateFnRef.current = async (messages: ChatMessage[]) => {
        const result = await client.generate({ messages, maxNewTokens: 80 });
        return result.text;
      };
      setTextGenStatus("ready");
      setDownloadProgress(100);
    } catch (err) {
      console.warn("Text gen worker failed:", err);
      setTextGenStatus("failed");
    } finally {
      loadingRef.current = false;
    }
  }, [fallbackAiEnabled, setTextGenStatus, setDownloadProgress]);

  useEffect(() => {
    initChat();
    initSettings();
    if (typeof navigator !== "undefined" && "gpu" in navigator) {
      setWebGpu(true);
    }
    // 모바일 감지
    import("@/lib/ai/runtime").then(({ isMobileDevice }) => {
      setIsMobile(isMobileDevice());
    });
    // 페이지 진입 시 바로 모델 로드 시작
    startModelLoad();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = useCallback(
    async (text: string) => {
      const session = activeSession();
      if (!session) return;

      addMessage({ role: "user", content: text, language: "ko" });
      setTyping(true);

      // 아직 로딩 중이면 완료될 때까지 대기
      if (fallbackAiEnabled && !generateFnRef.current) {
        await startModelLoad();
      }

      try {
        const result = await processMessage(text, session.messages, {
          fallbackAiEnabled,
          generateFn: generateFnRef.current,
        });

        addMessage({
          role: "assistant",
          content: result.text,
          language: result.language,
        });

        if (autoTts && ttsEnabled && ttsPlayRef.current) {
          ttsPlayRef.current(result.text, result.language).catch(console.warn);
        }
      } finally {
        setTyping(false);
      }
    },
    [activeSession, addMessage, setTyping, fallbackAiEnabled, startModelLoad, autoTts, ttsEnabled]
  );

  const handleTts = useCallback(async (text: string, lang: Language) => {
    if (!ttsPlayRef.current) {
      try {
        const { getTtsClient } = await import("@/lib/ai/worker-client");
        const client = await getTtsClient();
        ttsPlayRef.current = async (t: string, l: Language) => {
          const { playTts } = await import("@/lib/ai/tts");
          const audio = await client.synthesize({ text: t, language: l });
          await playTts(audio);
        };
      } catch (err) {
        console.warn("TTS not available:", err);
        return;
      }
    }
    ttsPlayRef.current(text, lang).catch(console.warn);
  }, []);

  const handleSttStart = useCallback(async () => {
    setIsRecording(true);
    try {
      const { startStt } = await import("@/lib/ai/stt");
      await startStt({
        onTranscript: (text) => { if (text.trim()) handleSend(text); },
        onStop: () => setIsRecording(false),
      });
    } catch (err) {
      console.warn("STT not available:", err);
      setIsRecording(false);
    }
  }, [handleSend]);

  const handleSttStop = useCallback(() => {
    setIsRecording(false);
    import("@/lib/ai/stt").then(({ stopStt }) => stopStt()).catch(console.warn);
  }, []);

  const sessionTitle = activeSession()?.title ?? "새 대화";

  return (
    <div className="flex h-full overflow-hidden" style={{ backgroundColor: "var(--bg-base)" }}>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col">
        <SessionSidebar />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="absolute inset-0"
            style={{ background: "rgba(26,22,17,0.55)" }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 h-full z-10">
            <SessionSidebar onClose={() => setSidebarOpen(false)} />
          </aside>
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4 z-20 btn-chunky w-9 h-9 flex items-center justify-center"
            style={{ background: "var(--white)", color: "var(--ink)" }}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main chat */}
      <main
        className="flex-1 flex flex-col min-w-0 border-l-0 md:border-l-2"
        style={{ borderColor: "var(--ink)", backgroundColor: "var(--bg-surface)" }}
      >
        <header
          className="flex items-center gap-3 px-4 py-3 border-b-2 shrink-0"
          style={{ borderColor: "var(--ink)", backgroundColor: "var(--cream-dark)" }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden btn-chunky w-9 h-9 flex items-center justify-center"
            style={{ background: "var(--white)", color: "var(--ink)" }}
          >
            <Menu size={18} />
          </button>
          <div className="flex-1 min-w-0">
            <h1
              className="font-extrabold text-base truncate"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {sessionTitle}
            </h1>
          </div>
          <VoiceControls />
        </header>

        <StatusBar />
        <MessageList onTts={handleTts} onQuickSend={handleSend} />
        <MessageInput
          onSend={handleSend}
          onSttStart={handleSttStart}
          onSttStop={handleSttStop}
          isRecording={isRecording}
        />
      </main>
    </div>
  );
}
