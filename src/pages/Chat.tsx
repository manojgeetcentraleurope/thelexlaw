import { useRef, useEffect, useState } from 'react';
import { useLegalChat } from '@/hooks/useLegalChat';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { TypingIndicator } from '@/components/TypingIndicator';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { useToast } from '@/hooks/use-toast';
import { PageLayout } from '@/components/layout/PageLayout';
import { Button } from '@/components/ui/button';
import { MessageSquarePlus, Sparkles, PanelLeftClose, PanelLeft } from 'lucide-react';

const QUICK_PROMPTS = [
  "Help me with a cheque bounce case",
  "What are my rights as a tenant?",
  "How do I file for divorce?",
  "Explain anticipatory bail",
  "My employer hasn't paid salary",
  "What to do after receiving an FIR?",
  "How to file a consumer complaint?",
  "What is Section 498A IPC?",
];

const Chat = () => {
  const { 
    messages, isLoading, error, sendMessage, clearChat,
    documentContext, uploadDocument, clearDocument, chatMode, setChatMode,
  } = useLegalChat();
  
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [documentName, setDocumentName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    }
  }, [error, toast]);

  const handleFileUpload = (content: string, filename: string) => {
    uploadDocument(content);
    setDocumentName(filename);
    toast({ title: "Document Loaded", description: `"${filename}" is now available as a reference.` });
  };

  const handleClearDocument = () => {
    clearDocument();
    setDocumentName('');
    toast({ title: "Document Removed", description: "Reference document has been cleared." });
  };

  return (
    <PageLayout>
      <div className="flex h-[calc(100vh-10rem)]">
        {/* Sidebar - Desktop */}
        <div className={`hidden md:flex flex-col border-r bg-card/50 transition-all duration-300 ${sidebarOpen ? 'w-72' : 'w-0 overflow-hidden'}`}>
          <div className="p-4 border-b flex items-center justify-between">
            <h3 className="font-serif font-bold text-sm">AI Legal Chat</h3>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(false)}>
              <PanelLeftClose className="w-4 h-4" />
            </Button>
          </div>

          <div className="p-3">
            <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={clearChat}>
              <MessageSquarePlus className="w-4 h-4" /> New Chat
            </Button>
          </div>

          <div className="px-3 pb-2">
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Quick Prompts
            </p>
            <div className="space-y-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={isLoading}
                  className="w-full text-left text-xs px-3 py-2 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar with sidebar toggle */}
          {!sidebarOpen && (
            <div className="hidden md:flex items-center px-4 py-2 border-b">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSidebarOpen(true)}>
                <PanelLeft className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div className="flex-1 overflow-hidden max-w-4xl mx-auto w-full flex flex-col">
            {messages.length === 0 ? (
              <WelcomeScreen onExampleClick={sendMessage} />
            ) : (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                  <TypingIndicator />
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
            
            <ChatInput 
              onSend={sendMessage} 
              isLoading={isLoading}
              onFileUpload={handleFileUpload}
              hasDocument={!!documentContext}
              documentName={documentName}
              onClearDocument={handleClearDocument}
              selectedMode={chatMode}
              onModeChange={setChatMode}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Chat;
