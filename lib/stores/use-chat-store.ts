import { create } from "zustand";
import type { Session, Message } from "@/types/chat";
import {
  loadSessions,
  saveSessions,
  loadActiveSessionId,
  saveActiveSessionId,
  createSession,
  addMessageToSession,
  deleteSession,
} from "@/lib/storage/sessions";
import { generateId } from "@/lib/utils/id";

interface ChatState {
  sessions: Session[];
  activeSessionId: string | null;
  isTyping: boolean;

  // Selectors
  activeSession: () => Session | undefined;

  // Actions
  init: () => void;
  createNewSession: () => void;
  switchSession: (id: string) => void;
  deleteSessionById: (id: string) => void;
  addMessage: (message: Omit<Message, "id" | "timestamp">) => Message;
  setTyping: (typing: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  sessions: [],
  activeSessionId: null,
  isTyping: false,

  activeSession: () => {
    const { sessions, activeSessionId } = get();
    return sessions.find((s) => s.id === activeSessionId);
  },

  init: () => {
    let sessions = loadSessions();
    const savedActiveId = loadActiveSessionId();

    if (sessions.length === 0) {
      const newSession = createSession();
      sessions = [newSession];
      saveSessions(sessions);
    }

    const activeSessionId =
      savedActiveId && sessions.find((s) => s.id === savedActiveId)
        ? savedActiveId
        : sessions[0].id;

    set({ sessions, activeSessionId });
  },

  createNewSession: () => {
    const newSession = createSession();
    set((state) => {
      const sessions = [newSession, ...state.sessions];
      saveSessions(sessions);
      saveActiveSessionId(newSession.id);
      return { sessions, activeSessionId: newSession.id };
    });
  },

  switchSession: (id: string) => {
    saveActiveSessionId(id);
    set({ activeSessionId: id });
  },

  deleteSessionById: (id: string) => {
    set((state) => {
      const sessions = deleteSession(state.sessions, id);
      if (sessions.length === 0) {
        const newSession = createSession();
        sessions.push(newSession);
      }
      const activeSessionId =
        state.activeSessionId === id ? sessions[0].id : state.activeSessionId;
      saveSessions(sessions);
      if (activeSessionId) saveActiveSessionId(activeSessionId);
      return { sessions, activeSessionId };
    });
  },

  addMessage: (messageData) => {
    const message: Message = {
      id: generateId(),
      timestamp: Date.now(),
      ...messageData,
    };

    set((state) => {
      const sessions = state.sessions.map((s) =>
        s.id === state.activeSessionId ? addMessageToSession(s, message) : s
      );
      saveSessions(sessions);
      return { sessions };
    });

    return message;
  },

  setTyping: (typing: boolean) => set({ isTyping: typing }),
}));
