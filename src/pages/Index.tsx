import { useRef, useEffect, useState } from 'react';
import { useLegalChat } from '@/hooks/useLegalChat';
import { Header } from '@/components/Header';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { TypingIndicator } from '@/components/TypingIndicator';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const { 
    messages, 
    isLoading, 
    error, 
    sendMessage, 
    clearChat,
    documentContext,
    uploadDocument,
    clearDocument,
  } = useLegalChat();
  
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [documentName, setDocumentName] = useState<string>('');

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleFileUpload = (content: string, filename: string) => {
    uploadDocument(content);
    setDocumentName(filename);
    toast({
      title: "Document Loaded",
      description: `"${filename}" is now available as a reference for your queries.`,
    });
  };

  const handleClearDocument = () => {
    clearDocument();
    setDocumentName('');
    toast({
      title: "Document Removed",
      description: "Reference document has been cleared.",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header 
        onClearChat={clearChat} 
        hasMessages={messages.length > 0}
        hasDocument={!!documentContext}
      />
      
      <main className="flex-1 overflow-hidden">
        <div className="h-full max-w-4xl mx-auto flex flex-col">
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
          />
        </div>
      </main>
    </div>
  );
};

export default Index;
