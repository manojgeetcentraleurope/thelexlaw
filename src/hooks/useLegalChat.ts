import { useState, useCallback, useEffect, useRef } from 'react';
import { analyzeLegalQuery, shouldShowLawyerRecommendations, type QueryAnalysis } from '@/lib/queryAnalysis';
import { fetchMatchingLawyers, logReferralEvent, type Lawyer, type MatchTier, type LawyerMatchResult } from '@/lib/lawyerService';
import { getPersonaConfig, type Persona } from '@/config/personas';
import {
  createChatSession,
  saveChatMessage,
  loadChatSessionMessages,
} from '@/lib/chatHistory';
import { logActivationOnce, logKpiEvent } from '@/lib/kpi';
import { getImmediateChatResponse, isCrisisMessage, MAX_CHAT_MESSAGE_LENGTH } from '@/lib/chatSafety';

export type ChatMode = 'beginner' | 'practice' | 'strategy' | 'quiz' | 'study' | 'moot';

export interface LawyerRecommendation {
  lawyers: Lawyer[];
  analysis: QueryAnalysis;
  query: string;
  tier: MatchTier;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  lawyerRecommendation?: LawyerRecommendation;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/legal-chat`;

export const useLegalChat = (persona: Persona = 'client', initialMode?: ChatMode, languagePromptName: string = 'English') => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documentContext, setDocumentContext] = useState<string | null>(null);
  const personaDefaultMode = getPersonaConfig(persona).defaultMode;
  const [chatMode, setChatMode] = useState<ChatMode>(initialMode ?? personaDefaultMode);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [historyVersion, setHistoryVersion] = useState(0);
  const shownLegalAreasRef = useRef<Set<string>>(new Set());

  // When persona changes, reset to that persona's default mode (unless an initialMode override is supplied)
  useEffect(() => {
    if (!initialMode) {
      setChatMode(getPersonaConfig(persona).defaultMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persona]);

  const generateId = () => Math.random().toString(36).substring(2, 15);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isLoading) return;
    if (content.length > MAX_CHAT_MESSAGE_LENGTH) {
      setError(`Please keep your message within ${MAX_CHAT_MESSAGE_LENGTH.toLocaleString()} characters.`);
      return;
    }
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    // Safety replies render before any network-backed history work.
    const immediateResponse = getImmediateChatResponse(content);
    if (immediateResponse) {
      setMessages(prev => [...prev, { id: generateId(), role: 'assistant', content: immediateResponse, timestamp: new Date() }]);
      setIsLoading(false);
    }

    // KPI: chat activation (once per persona per session)
    logActivationOnce(persona);

    // Create or reuse a chat session for persistence
    let sessionId = activeSessionId;
    if (!sessionId) {
      sessionId = await createChatSession(persona, chatMode, content);
      if (sessionId) {
        setActiveSessionId(sessionId);
        setHistoryVersion(v => v + 1);
      }
    }
    if (sessionId) {
      // fire-and-forget — persistence shouldn't block UX
      saveChatMessage(sessionId, 'user', content).catch(() => {});
    }

    if (immediateResponse) {
      if (sessionId) saveChatMessage(sessionId, 'assistant', immediateResponse).catch(() => {});
      return;
    }

    // Analyze query for lawyer recommendations (fast, <50ms)
    const analysis = analyzeLegalQuery(content);
    const personaAllowsRecs = getPersonaConfig(persona).showLawyerRecommendations;
    const crisisConversation = messages.some(m => m.role === 'user' && isCrisisMessage(m.content));
    const baseShould = !crisisConversation && personaAllowsRecs && shouldShowLawyerRecommendations(analysis);

    // De-duplicate: only show one lawyer card per legalArea per session
    const areaKey = analysis.legalArea ?? '__generic__';
    const alreadyShown = shownLegalAreasRef.current.has(areaKey);
    const showRecommendations = baseShould && !alreadyShown;

    // Fetch lawyers in parallel with AI response if needed
    let lawyersPromise: Promise<LawyerMatchResult> | null = null;
    if (showRecommendations) {
      lawyersPromise = fetchMatchingLawyers(analysis);
    }

    let assistantContent = '';
    const assistantId = generateId();

    const updateAssistant = (chunk: string, recommendation?: LawyerRecommendation) => {
      assistantContent += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && last.id === assistantId) {
          return prev.map((m, i) => 
            i === prev.length - 1 ? { 
              ...m, 
              content: assistantContent,
              lawyerRecommendation: recommendation || m.lawyerRecommendation
            } : m
          );
        }
        return [...prev, {
          id: assistantId,
          role: 'assistant' as const,
          content: assistantContent,
          timestamp: new Date(),
          lawyerRecommendation: recommendation
        }];
      });
    };

    try {
      const apiMessages = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: apiMessages,
          documentContext,
          mode: chatMode,
          persona,
          language: languagePromptName,
        }),
      });

      if (!response.ok || !response.body) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);

          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(jsonStr);
            const cnt = parsed.choices?.[0]?.delta?.content;
            if (cnt) updateAssistant(cnt);
          } catch {
            buffer = line + '\n' + buffer;
            break;
          }
        }
      }

      // Final buffer flush
      if (buffer.trim()) {
        for (let raw of buffer.split('\n')) {
          if (!raw) continue;
          if (raw.endsWith('\r')) raw = raw.slice(0, -1);
          if (raw.startsWith(':') || raw.trim() === '') continue;
          if (!raw.startsWith('data: ')) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const cnt = parsed.choices?.[0]?.delta?.content;
            if (cnt) updateAssistant(cnt);
          } catch { /* ignore */ }
        }
      }

      // Add lawyer recommendations after streaming is complete
      if (lawyersPromise) {
        const { lawyers, tier } = await lawyersPromise;
        if (lawyers.length > 0 || showRecommendations) {
          const recommendation: LawyerRecommendation = {
            lawyers,
            analysis,
            query: content,
            tier,
          };

          shownLegalAreasRef.current.add(areaKey);

          // Update the message with recommendations
          setMessages(prev => prev.map(m =>
            m.id === assistantId
              ? { ...m, lawyerRecommendation: recommendation }
              : m
          ));

          // Log analytics
          if (lawyers.length > 0) {
            logReferralEvent(lawyers[0].id, 'ai_referral', content, analysis);
            logKpiEvent('lawyer_card_shown', {
              persona,
              legalArea: analysis.legalArea,
              location: analysis.location,
              lawyerId: lawyers[0].id,
            });
          } else {
            logReferralEvent(null, 'ai_referral_no_match', content, analysis);
          }
        }
      }

      // Persist assistant message
      if (sessionId && assistantContent) {
        saveChatMessage(sessionId, 'assistant', assistantContent).catch(() => {});
      }

    } catch (err) {
      console.error('Chat error:', err);
      setError(err instanceof Error ? err.message : 'Failed to send message');
      // Remove the incomplete assistant message if there was an error
      setMessages(prev => prev.filter(m => m.id !== assistantId || m.content));
    } finally {
      setIsLoading(false);
    }
  }, [messages, documentContext, chatMode, persona, activeSessionId, languagePromptName, isLoading]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
    setActiveSessionId(null);
    shownLegalAreasRef.current = new Set();
  }, []);

  const loadSession = useCallback(async (sessionId: string) => {
    if (!sessionId) {
      clearChat();
      return;
    }
    setIsLoading(true);
    const rows = await loadChatSessionMessages(sessionId);
    const loaded: Message[] = rows.map(r => ({
      id: r.id,
      role: r.role,
      content: r.content,
      timestamp: new Date(r.created_at),
    }));
    setMessages(loaded);
    setActiveSessionId(sessionId);
    shownLegalAreasRef.current = new Set();
    setIsLoading(false);
  }, [clearChat]);

  const uploadDocument = useCallback((content: string) => {
    setDocumentContext(content);
  }, []);

  const clearDocument = useCallback(() => {
    setDocumentContext(null);
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    documentContext,
    uploadDocument,
    clearDocument,
    chatMode,
    setChatMode,
    activeSessionId,
    loadSession,
    historyVersion,
  };
};
