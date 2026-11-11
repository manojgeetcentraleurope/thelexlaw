import { useRef, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLegalChat } from '@/hooks/useLegalChat';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { TypingIndicator } from '@/components/TypingIndicator';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { ChatHistorySidebar } from '@/components/ChatHistorySidebar';
import { MobileHistoryDrawer } from '@/components/MobileHistoryDrawer';
import { PersonaSwitcher } from '@/components/PersonaSwitcher';
import { ShareExportMenu } from '@/components/ShareExportMenu';
import { ChatWhatsAppCTA } from '@/components/ChatWhatsAppCTA';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useToast } from '@/hooks/use-toast';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { MessageSquarePlus, Sparkles, PanelLeftClose, PanelLeft, History, Globe } from 'lucide-react';
import { usePersona } from '@/hooks/usePersona';
import { useLanguage } from '@/hooks/useLanguage';
import { getLanguage } from '@/config/languages';
import { getPersonaConfig } from '@/config/personas';
import { getQuickPrompts } from '@/config/quickPrompts';
import type { ChatMode } from '@/components/ModeSelector';
import { isCrisisMessage, WAIT_NOTICE_DELAY_MS } from '@/lib/chatSafety';

const VALID_MODES: ChatMode[] = ['beginner', 'practice', 'strategy', 'quiz', 'study', 'moot'];

const Chat = () => {
  const { persona, setPersona } = usePersona();
  const { language, setLanguage, hasChosen } = useLanguage(persona);
  const [searchParams, setSearchParams] = useSearchParams();
  const config = getPersonaConfig(persona);
  const lang = getLanguage(language);
  const quickPrompts = getQuickPrompts(persona, language, config.quickPrompts);

  const urlMode = searchParams.get('mode');
  const initialMode: ChatMode | undefined =
    urlMode && (VALID_MODES as string[]).includes(urlMode) && config.modes.includes(urlMode as ChatMode)
      ? (urlMode as ChatMode)
      : undefined;

  const {
    messages, isLoading, error, sendMessage, clearChat,
    documentContext, uploadDocument, clearDocument, chatMode, setChatMode,
    activeSessionId, loadSession, historyVersion,
  } = useLegalChat(persona, initialMode, lang.promptName);

  const [langOpen, setLangOpen] = useState(false);
  const crisisConversation = messages.some(m => m.role === 'user' && isCrisisMessage(m.content));
  const waitingForAnswer = isLoading && messages[messages.length - 1]?.role === 'user';
  const [showWaitNotice, setShowWaitNotice] = useState(false);
  useEffect(() => {
    setShowWaitNotice(false);
    if (!waitingForAnswer) return;
    const timer = window.setTimeout(() => setShowWaitNotice(true), WAIT_NOTICE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [waitingForAnswer]);

  // Honor ?lang= passed from hero/shared links before prompting
  useEffect(() => {
    const urlLang = searchParams.get('lang');
    if (urlLang && urlLang !== language) {
      const valid = ['en','hi','bn','ta','te','mr','gu','kn','ml','pa','or','ur'];
      if (valid.includes(urlLang)) {
        setLanguage(urlLang as typeof language);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Open selector on first visit for this persona (unless URL provided one)
  useEffect(() => {
    if (!hasChosen && !searchParams.get('lang')) setLangOpen(true);
  }, [hasChosen, persona, searchParams]);

  // Auto-send incoming ?q= from homepage hero (once, after language is set)
  const autoSentRef = useRef(false);
  useEffect(() => {
    const q = searchParams.get('q');
    if (!q || autoSentRef.current || langOpen || !hasChosen) return;
    autoSentRef.current = true;
    sendMessage(q);
    // Clear ?q= so refresh doesn't re-send
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, langOpen, hasChosen]);

  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [documentName, setDocumentName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (error) {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    }
  }, [error, toast]);

  const handleFileUpload = (content: string, filename: string) => {
    uploadDocument(content);
    setDocumentName(filename);
    toast({ title: 'Document Loaded', description: `"${filename}" is now available as a reference.` });
  };

  const handleClearDocument = () => {
    clearDocument();
    setDocumentName('');
    toast({ title: 'Document Removed', description: 'Reference document has been cleared.' });
  };

  return (
    <PageLayout hideFooter>
      <div className="flex h-[calc(100dvh-4rem)] md:h-[calc(100dvh-4rem)]">
        {/* Sidebar - Desktop */}
        <div className={`hidden md:flex flex-col border-r bg-card/50 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
          <div className="p-3 border-b flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-sm truncate">{config.brandTitle}</h3>
              <p className="text-[11px] text-muted-foreground truncate">{config.brandSubtitle}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => setSidebarOpen(false)}>
              <PanelLeftClose className="w-4 h-4" />
            </Button>
          </div>

          <div className="p-2">
            <Button variant="outline" size="sm" className="w-full justify-start gap-2 text-xs h-8" onClick={clearChat}>
              <MessageSquarePlus className="w-3.5 h-3.5" /> New Chat
            </Button>
          </div>

          <div className="px-2 pb-2 overflow-y-auto flex-1 space-y-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1 px-1">
                <History className="w-3 h-3" /> Recent Chats
              </p>
              <ChatHistorySidebar
                activeSessionId={activeSessionId}
                onSelectSession={(id) => id ? loadSession(id) : clearChat()}
                refreshKey={historyVersion}
              />
            </div>

            <div>
              <p className="text-[11px] font-medium text-muted-foreground mb-1.5 flex items-center gap-1 px-1">
                <Sparkles className="w-3 h-3" /> Quick Prompts
              </p>
              <div className="space-y-0.5">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={isLoading}
                    className="w-full text-left text-xs px-2.5 py-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar with sidebar toggle */}
          <div className="hidden md:flex items-center justify-between px-4 py-2 border-b">
            <div className="flex items-center gap-2">
              {!sidebarOpen && (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(true)}>
                  <PanelLeft className="w-4 h-4" />
                </Button>
              )}
              {!sidebarOpen && <PersonaSwitcher current={persona} hasActiveChat={messages.length > 0} onChange={(p) => { clearChat(); setPersona(p); }} />}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => setLangOpen(true)}>
                <Globe className="w-3.5 h-3.5" />
                {lang.native}
              </Button>
              <ShareExportMenu messages={messages} persona={persona} />
            </div>
          </div>
          {/* Mobile sticky header: history + persona switcher + language + share */}
          <div className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
            <div className="flex items-center gap-1 min-w-0">
              <MobileHistoryDrawer
                config={config}
                activeSessionId={activeSessionId}
                onSelectSession={(id) => id ? loadSession(id) : clearChat()}
                onClearChat={clearChat}
                onSendPrompt={sendMessage}
                isLoading={isLoading}
                refreshKey={historyVersion}
                quickPrompts={quickPrompts}
                open={historyOpen}
                onOpenChange={setHistoryOpen}
              />
              <PersonaSwitcher current={persona} hasActiveChat={messages.length > 0} onChange={(p) => { clearChat(); setPersona(p); }} />
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-11 gap-1 px-2 text-xs"
                onClick={() => setLangOpen(true)}
                aria-label="Change language"
              >
                <Globe className="w-4 h-4" />
                <span className="max-w-[60px] truncate">{lang.native}</span>
              </Button>
              <ShareExportMenu messages={messages} persona={persona} />
            </div>
          </div>

          <div className="flex-1 overflow-hidden max-w-4xl mx-auto w-full flex flex-col min-h-0">
            {messages.length === 0 ? (
              <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
                <WelcomeScreen onExampleClick={sendMessage} persona={persona} />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4 min-h-0">
                {messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={message}
                    sessionId={activeSessionId}
                    persona={persona}
                    chatMode={chatMode}
                    hideLawyerRecommendations={crisisConversation}
                  />
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                  <div role="status" aria-live="polite">
                    <TypingIndicator />
                    {showWaitNotice && <p className="text-sm text-muted-foreground mt-2">Still working on your answer...</p>}
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}

            {!crisisConversation && <ChatWhatsAppCTA persona={persona} />}

            {/* Mobile new-chat shortcut above input */}
            <div className="md:hidden flex items-center justify-end gap-2 px-4 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs h-8"
                onClick={() => setHistoryOpen(true)}
                aria-label="Open recent chats"
              >
                <History className="w-3.5 h-3.5" />
                Recent Chats
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs h-8"
                onClick={clearChat}
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                New Chat
              </Button>
            </div>

            <ChatInput
              onSend={sendMessage}
              isLoading={isLoading}
              onFileUpload={handleFileUpload}
              hasDocument={!!documentContext}
              documentName={documentName}
              onClearDocument={handleClearDocument}
              selectedMode={chatMode}
              onModeChange={setChatMode}
              persona={persona}
            />
          </div>
        </div>
      </div>
      <LanguageSelector
        open={langOpen}
        onSelect={(code) => { setLanguage(code); setLangOpen(false); }}
        onOpenChange={(o) => {
          // If user manages to dismiss without choosing, lock in English so the modal doesn't reopen forever
          if (!o && !hasChosen) setLanguage('en');
          setLangOpen(o);
        }}
        persona={persona}
        current={language}
        required={!hasChosen}
      />
    </PageLayout>
  );
};

export default Chat;
