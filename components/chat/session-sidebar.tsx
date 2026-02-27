"use client";

import { Plus, Trash2, MessageSquare } from "lucide-react";
import { useChatStore } from "@/lib/stores/use-chat-store";
import { formatTimestamp } from "@/lib/utils/time";

interface SessionSidebarProps {
  onClose?: () => void;
}

export function SessionSidebar({ onClose }: SessionSidebarProps) {
  const { sessions, activeSessionId, createNewSession, switchSession, deleteSessionById } =
    useChatStore();

  const handleNewSession = () => {
    createNewSession();
    onClose?.();
  };

  const handleSwitch = (id: string) => {
    switchSession(id);
    onClose?.();
  };

  return (
    <div
      className="flex flex-col h-full sidebar-slide"
      style={{ backgroundColor: "var(--bg-sidebar)", borderRight: "2px solid var(--ink)" }}
    >
      {/* ── Header ── */}
      <div
        className="p-5 border-b-2"
        style={{ borderColor: "var(--ink)" }}
      >
        {/* Brand lockup */}
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-10 h-10 rounded-xl border-2 flex items-center justify-center text-xl font-bold"
            style={{
              borderColor: "var(--ink)",
              background: "var(--yellow)",
              boxShadow: "3px 3px 0 var(--ink)",
            }}
          >
            🤖
          </div>
          <div>
            <div
              className="font-extrabold text-lg leading-none"
              style={{ fontFamily: "var(--font-display)" }}
            >
              덤봇
            </div>
            <div
              className="text-xs font-medium mt-0.5"
              style={{ color: "var(--ink-soft)" }}
            >
              DumbBot
            </div>
          </div>
        </div>

        {/* New chat button */}
        <button
          onClick={handleNewSession}
          className="btn-chunky w-full flex items-center justify-center gap-2 py-2.5 text-sm"
          style={{
            background: "var(--coral)",
            color: "#fff",
            borderColor: "var(--ink)",
          }}
        >
          <Plus size={15} strokeWidth={2.5} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
            새 대화
          </span>
        </button>
      </div>

      {/* ── Session list ── */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <div className="sidebar-divider">대화 목록</div>

        <div className="space-y-1 mt-1">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`session-item group flex items-start gap-2.5 ${
                session.id === activeSessionId ? "active" : ""
              }`}
              onClick={() => handleSwitch(session.id)}
            >
              <MessageSquare
                size={13}
                className="mt-0.5 shrink-0"
                style={{ color: "var(--ink-soft)" }}
              />
              <div className="flex-1 min-w-0">
                <p
                  className="text-sm font-semibold truncate leading-snug"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  {session.title}
                </p>
                <p
                  className="text-xs mt-0.5"
                  style={{ color: "var(--ink-soft)", fontFamily: "var(--font-mono)" }}
                >
                  {formatTimestamp(session.updatedAt)}
                  {session.messages.length > 0 && (
                    <span className="ml-1.5 opacity-60">·{session.messages.length}</span>
                  )}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSessionById(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded transition-all hover:bg-red-100"
                style={{ color: "var(--coral)" }}
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <div
        className="p-4 border-t-2"
        style={{ borderColor: "var(--ink)" }}
      >
        <div
          className="text-xs font-bold text-center"
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--ink-soft)",
            letterSpacing: "0.05em",
          }}
        >
          {sessions.length}개 대화 저장됨
        </div>
      </div>
    </div>
  );
}
