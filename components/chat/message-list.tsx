"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { useChatStore } from "@/lib/stores/use-chat-store";
import { useSettingsStore } from "@/lib/stores/use-settings-store";
import { formatTime } from "@/lib/utils/time";
import type { Message } from "@/types/chat";

/* ── Typing indicator ──────────────────────────────────────── */
const SLOW_MESSAGES = [
  { after: 5,  text: "잠깐만요... 생각 중이에요 🤔" },
  { after: 12, text: "좀 오래 걸리고 있네요 ㅠㅠ 조금만 기다려줘요" },
  { after: 25, text: "ㄹㅇ 오래 걸리는 중... 모델 첫 로딩이면 좀 걸릴 수 있어요" },
];

function TypingIndicator() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const slowMsg = [...SLOW_MESSAGES]
    .reverse()
    .find((m) => elapsed >= m.after)?.text ?? null;

  return (
    <div className="flex items-end gap-2.5 msg-appear">
      <div className="bot-avatar bot-wobble">🤖</div>
      <div className="flex flex-col gap-1.5">
        <div
          className="bubble-bot px-4 py-3 flex items-center gap-1.5"
          style={{ minWidth: "64px" }}
        >
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
        {slowMsg && (
          <p
            className="text-xs px-1 msg-appear"
            style={{ color: "var(--ink-soft)", fontFamily: "var(--font-body)" }}
          >
            {slowMsg}
          </p>
        )}
      </div>
    </div>
  );
}

/* ── Single message bubble ─────────────────────────────────── */
interface BubbleProps {
  message: Message;
  onTts?: (text: string, lang: Message["language"]) => void;
  showTts: boolean;
  isLatestBot: boolean;
}

function MessageBubble({ message, onTts, showTts, isLatestBot }: BubbleProps) {
  const isUser = message.role === "user";
  const [avatarClass, setAvatarClass] = useState("");

  useEffect(() => {
    if (!isUser && isLatestBot) {
      setAvatarClass("bot-wobble");
      const t = setTimeout(() => setAvatarClass(""), 600);
      return () => clearTimeout(t);
    }
  }, [isUser, isLatestBot]);

  return (
    <div
      className={`flex items-end gap-2.5 msg-appear ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className={`bot-avatar ${avatarClass}`}>🤖</div>
      )}

      {/* Bubble + meta */}
      <div
        className={`group flex flex-col gap-1 max-w-[72%] ${isUser ? "items-end" : "items-start"}`}
      >
        <div className={`px-4 py-2.5 ${isUser ? "bubble-user" : "bubble-bot"}`}>
          <p style={{ whiteSpace: "pre-wrap" }}>{message.content}</p>
        </div>

        {/* Hover-reveal meta row */}
        <div
          className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${
            isUser ? "flex-row-reverse" : ""
          }`}
        >
          <span
            className="text-xs"
            style={{ color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}
          >
            {formatTime(message.timestamp)}
          </span>

          {!isUser && showTts && onTts && (
            <button
              onClick={() => onTts(message.content, message.language)}
              className="btn-chunky p-1 text-xs"
              style={{ background: "var(--white)", color: "var(--ink)" }}
              title="음성으로 듣기"
            >
              <Volume2 size={11} />
            </button>
          )}

          {/* Language tag */}
          <span
            className="text-xs px-1.5 py-0.5 rounded-full border font-bold"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "0.6rem",
              letterSpacing: "0.05em",
              borderColor: "var(--ink)",
              color: "var(--ink-soft)",
              background: "var(--cream)",
            }}
          >
            {message.language.toUpperCase()}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Empty state ───────────────────────────────────────────── */
const PROMPTS = ["안녕!", "Hello!", "뭐 먹을까?", "날씨 어때?", "자기소개 해봐", "What are you?"];

function EmptyState({ onQuickSend }: { onQuickSend?: (t: string) => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 p-8">
      {/* Hero */}
      <div
        className="w-24 h-24 rounded-2xl border-2 flex items-center justify-center text-5xl"
        style={{
          borderColor: "var(--ink)",
          background: "var(--yellow)",
          boxShadow: "5px 5px 0 var(--ink)",
          animation: "wobble 3s ease-in-out infinite",
          animationDelay: "1s",
        }}
      >
        🤖
      </div>

      <div className="text-center">
        <h2
          className="text-2xl font-extrabold mb-1"
          style={{ fontFamily: "var(--font-display)" }}
        >
          안녕하세요!
        </h2>
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>
          저는 덤봇이에요. 좀 멍청하지만 열심히 할게요 😅
        </p>
      </div>

      {/* Quick prompts */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
        {PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => onQuickSend?.(q)}
            className="btn-chunky py-2 px-3 text-xs text-center"
            style={{
              background: "var(--white)",
              color: "var(--ink)",
              borderColor: "var(--ink)",
              fontFamily: "var(--font-body)",
            }}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Message list ──────────────────────────────────────────── */
interface MessageListProps {
  onTts?: (text: string, lang: Message["language"]) => void;
  onQuickSend?: (text: string) => void;
}

export function MessageList({ onTts, onQuickSend }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { activeSession, isTyping } = useChatStore();
  const { ttsEnabled } = useSettingsStore();
  const session = activeSession();
  const messages = session?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isTyping]);

  if (messages.length === 0 && !isTyping) {
    return <EmptyState onQuickSend={onQuickSend} />;
  }

  const lastBotIndex = messages.reduce(
    (acc, m, i) => (m.role === "assistant" ? i : acc),
    -1
  );

  return (
    <div
      className="flex-1 overflow-y-auto scrollbar-thin"
      style={{ padding: "24px 20px", display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {messages.map((msg, i) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          onTts={onTts}
          showTts={ttsEnabled}
          isLatestBot={i === lastBotIndex}
        />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
