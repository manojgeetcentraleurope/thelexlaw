import type { ChatMessageRow, ChatSessionRow } from './chatHistory';

const KEY = 'lexlaw_private_guest_chats_v1';
interface GuestChat extends ChatSessionRow { messages: ChatMessageRow[] }

function read(): GuestChat[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function write(chats: GuestChat[]) { localStorage.setItem(KEY, JSON.stringify(chats.slice(0, 50))); }

export const isGuestChat = (id: string) => read().some(chat => chat.id === id);
export const listGuestChats = (): ChatSessionRow[] => read().map(({ messages, ...session }) => session);
export const loadGuestMessages = (id: string): ChatMessageRow[] => read().find(chat => chat.id === id)?.messages ?? [];

export function createGuestChat(persona: string, mode: string, title: string): string {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  write([{ id, persona, mode, title, created_at: now, updated_at: now, messages: [] }, ...read()]);
  return id;
}

export function saveGuestMessage(id: string, role: 'user' | 'assistant', content: string, metadata?: Record<string, unknown>) {
  const now = new Date().toISOString();
  write(read().map(chat => chat.id === id ? {
    ...chat, updated_at: now,
    messages: [...chat.messages, { id: crypto.randomUUID(), session_id: id, role, content, metadata: metadata ?? null, created_at: now }],
  } : chat));
}

export function renameGuestChat(id: string, title: string) {
  write(read().map(chat => chat.id === id ? { ...chat, title: title.slice(0, 80) } : chat));
}

export function deleteGuestChat(id: string) { write(read().filter(chat => chat.id !== id)); }