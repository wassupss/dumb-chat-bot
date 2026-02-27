import type { Session, Message } from "@/types/chat";
import { generateId } from "@/lib/utils/id";

const SESSIONS_KEY = "dumb-chat:sessions";
const ACTIVE_SESSION_KEY = "dumb-chat:active-session";

export function loadSessions(): Session[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as Session[]) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: Session[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
}

export function loadActiveSessionId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACTIVE_SESSION_KEY);
}

export function saveActiveSessionId(id: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(ACTIVE_SESSION_KEY, id);
}

export function createSession(title = "새 대화"): Session {
  return {
    id: generateId(),
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
  };
}

export function addMessageToSession(session: Session, message: Message): Session {
  return {
    ...session,
    messages: [...session.messages, message],
    updatedAt: Date.now(),
    title: session.messages.length === 0 ? message.content.slice(0, 30) : session.title,
  };
}

export function deleteSession(sessions: Session[], id: string): Session[] {
  return sessions.filter((s) => s.id !== id);
}
