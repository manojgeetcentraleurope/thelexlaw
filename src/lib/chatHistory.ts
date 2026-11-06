import { supabase } from '@/integrations/supabase/client';
import type { Persona } from '@/config/personas';
import type { ChatMode } from '@/components/ModeSelector';
import { createGuestChat, deleteGuestChat, isGuestChat, listGuestChats, loadGuestMessages, renameGuestChat, saveGuestMessage } from './guestChatHistory';

const SESSION_ID_KEY = 'lexlaw_browser_session_id';

/** Stable per-browser anonymous session id (not Supabase auth session). */
export const getBrowserSessionId = (): string => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(SESSION_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_ID_KEY, id);
  }
  return id;
};

export interface ChatSessionRow {
  id: string;
  title: string;
  persona: string;
  mode: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatMessageRow {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export const createChatSession = async (
  persona: Persona,
  mode: ChatMode,
  firstMessage: string,
): Promise<string | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  const title = firstMessage.slice(0, 60).trim() || 'New Chat';
  if (!user) return createGuestChat(persona, mode, title);

  const { data, error } = await supabase
    .from('chat_sessions')
    .insert({
      user_id: user.id,
      session_id: null,
      title,
      persona,
      mode,
    })
    .select('id')
    .single();

  if (error) {
    console.error('createChatSession failed:', error);
    return null;
  }
  return data.id;
};

export const saveChatMessage = async (
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  metadata?: Record<string, unknown>,
): Promise<void> => {
  if (isGuestChat(sessionId)) {
    saveGuestMessage(sessionId, role, content, metadata);
    return;
  }
  const { error } = await supabase.from('chat_messages').insert([{
    session_id: sessionId,
    role,
    content,
    metadata: (metadata ?? null) as never,
  }]);
  if (error) console.error('saveChatMessage failed:', error);

  // Bump updated_at on the session
  await supabase
    .from('chat_sessions')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', sessionId);
};

export const listChatSessions = async (): Promise<ChatSessionRow[]> => {
  const { data: { user } } = await supabase.auth.getUser();
  const guestChats = listGuestChats();
  if (!user) return guestChats;

  const query = supabase
    .from('chat_sessions')
    .select('id, title, persona, mode, created_at, updated_at')
    .order('updated_at', { ascending: false })
    .limit(50);

  query.eq('user_id', user.id);

  const { data, error } = await query;
  if (error) {
    console.error('listChatSessions failed:', error);
    return guestChats;
  }
  return [...(data ?? []) as ChatSessionRow[], ...guestChats]
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 50);
};

export const loadChatSessionMessages = async (
  sessionId: string,
): Promise<ChatMessageRow[]> => {
  if (isGuestChat(sessionId)) return loadGuestMessages(sessionId);
  const { data, error } = await supabase
    .from('chat_messages')
    .select('id, session_id, role, content, metadata, created_at')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('loadChatSessionMessages failed:', error);
    return [];
  }
  return (data ?? []) as ChatMessageRow[];
};

export const renameChatSession = async (
  sessionId: string,
  newTitle: string,
): Promise<boolean> => {
  if (isGuestChat(sessionId)) { renameGuestChat(sessionId, newTitle); return true; }
  const { error } = await supabase
    .from('chat_sessions')
    .update({ title: newTitle.slice(0, 80) })
    .eq('id', sessionId);
  if (error) {
    console.error('renameChatSession failed:', error);
    return false;
  }
  return true;
};

export const deleteChatSession = async (sessionId: string): Promise<boolean> => {
  if (isGuestChat(sessionId)) { deleteGuestChat(sessionId); return true; }
  const { error } = await supabase
    .from('chat_sessions')
    .delete()
    .eq('id', sessionId);
  if (error) {
    console.error('deleteChatSession failed:', error);
    return false;
  }
  return true;
};

export const submitChatFeedback = async (
  args: {
    sessionId: string | null;
    messageClientId: string;
    rating: 'up' | 'down';
    contentExcerpt: string;
    persona: string;
    chatMode: string;
  },
): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from('chat_feedback').insert([{
    session_id: args.sessionId && !isGuestChat(args.sessionId) ? args.sessionId : null,
    message_client_id: args.messageClientId,
    rating: args.rating,
    content_excerpt: args.contentExcerpt.slice(0, 500),
    persona: args.persona,
    chat_mode: args.chatMode,
    user_id: user?.id ?? null,
  }] as never);
  if (error) {
    console.error('submitChatFeedback failed:', error);
    return false;
  }
  return true;
};
