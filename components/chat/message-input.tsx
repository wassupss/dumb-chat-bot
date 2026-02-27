"use client";

import { useState, useRef, useCallback, KeyboardEvent } from "react";
import { Send, Mic, MicOff } from "lucide-react";
import { useSettingsStore } from "@/lib/stores/use-settings-store";

interface MessageInputProps {
  onSend: (text: string) => void;
  onSttStart?: () => void;
  onSttStop?: () => void;
  isRecording?: boolean;
  disabled?: boolean;
}

export function MessageInput({
  onSend,
  onSttStart,
  onSttStop,
  isRecording = false,
  disabled = false,
}: MessageInputProps) {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { sttEnabled } = useSettingsStore();

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [text, disabled, onSend]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (e.nativeEvent.isComposing) return; // 한국어 IME 조합 중 Enter 무시
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 128) + "px";
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <div
      className="p-4 border-t-2"
      style={{ borderColor: "var(--ink)", backgroundColor: "var(--bg-base)" }}
    >
      <div className="input-box flex items-end gap-2 px-3 py-2">
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={isRecording ? "🎙️ 녹음 중..." : "메시지를 입력하세요…"}
          disabled={disabled || isRecording}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm outline-none leading-relaxed py-1.5 px-1"
          style={{
            color: "var(--text-primary)",
            fontFamily: "var(--font-body)",
            maxHeight: "128px",
            caretColor: "var(--coral)",
          }}
        />

        <div className="flex items-center gap-1.5 pb-0.5 shrink-0">
          {/* STT button */}
          {sttEnabled && (
            <button
              onClick={isRecording ? onSttStop : onSttStart}
              disabled={disabled}
              title={isRecording ? "녹음 중지" : "음성 입력"}
              className={`btn-chunky flex items-center justify-center w-9 h-9 ${
                isRecording ? "recording-pulse" : ""
              }`}
              style={{
                background: isRecording ? "var(--coral)" : "var(--white)",
                color: isRecording ? "#fff" : "var(--ink-soft)",
                borderColor: "var(--ink)",
              }}
            >
              {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          )}

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!canSend}
            className="btn-chunky flex items-center justify-center w-9 h-9"
            style={{
              background: canSend ? "var(--coral)" : "var(--cream-dark)",
              color: canSend ? "#fff" : "var(--ink-soft)",
              borderColor: "var(--ink)",
              transition: "all 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: canSend ? "scale(1)" : "scale(0.95)",
            }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>

      {/* Hint */}
      <p
        className="text-center mt-2 text-xs"
        style={{ color: "var(--ink-soft)", fontFamily: "var(--font-mono)", fontSize: "0.65rem" }}
      >
        Enter 전송 · Shift+Enter 줄바꿈
      </p>
    </div>
  );
}
