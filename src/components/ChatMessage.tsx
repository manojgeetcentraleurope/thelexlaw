import { useState } from 'react';
import { User, Scale, ThumbsUp, ThumbsDown, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message } from '@/hooks/useLegalChat';
import { LawyerRecommendations } from './LawyerRecommendations';
import { Button } from '@/components/ui/button';
import { submitChatFeedback } from '@/lib/chatHistory';
import { toast } from 'sonner';

interface ChatMessageProps {
  message: Message;
  sessionId?: string | null;
  persona?: string;
  chatMode?: string;
  hideLawyerRecommendations?: boolean;
}

export const ChatMessage = ({ message, sessionId, persona, chatMode, hideLawyerRecommendations }: ChatMessageProps) => {
  const isUser = message.role === 'user';
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [copied, setCopied] = useState(false);

  const sendFeedback = async (rating: 'up' | 'down') => {
    const next = feedback === rating ? null : rating;
    setFeedback(next);
    if (!next) return;
    const ok = await submitChatFeedback({
      sessionId: sessionId ?? null,
      messageClientId: message.id,
      rating,
      contentExcerpt: message.content,
      persona: persona ?? 'client',
      chatMode: chatMode ?? 'beginner',
    });
    if (ok) toast.success(rating === 'up' ? 'Thanks for the feedback!' : 'Noted — we’ll improve this.');
  };


  const copyContent = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 animate-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full gradient-hero flex items-center justify-center shadow-gold">
          <Scale className="w-4 h-4 text-primary-foreground" />
        </div>
      )}
      
      <div className={`min-w-0 max-w-[88%] sm:max-w-[80%] ${isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
        {isUser ? (
          <div className="whitespace-pre-wrap">{message.content}</div>
        ) : (
          <div className="prose prose-sm max-w-none prose-headings:font-serif prose-headings:text-foreground prose-p:text-foreground prose-p:leading-relaxed prose-strong:text-foreground prose-strong:font-semibold prose-li:text-foreground prose-a:text-primary prose-a:underline prose-code:text-foreground prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-table:text-sm prose-th:bg-muted prose-th:text-foreground prose-th:font-semibold prose-td:border prose-th:border prose-th:p-2 prose-td:p-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        
        {!isUser && !hideLawyerRecommendations && message.lawyerRecommendation && (
          <LawyerRecommendations
            lawyers={message.lawyerRecommendation.lawyers}
            userQuery={message.lawyerRecommendation.query}
            analysis={message.lawyerRecommendation.analysis}
            tier={message.lawyerRecommendation.tier}
          />
        )}

        {/* Feedback & actions for assistant messages */}
        {!isUser && message.content && (
          <div className="flex items-center gap-1 mt-3 pt-2 border-t border-border/50">
            <Button
              variant="ghost" size="icon" className={`h-7 w-7 ${feedback === 'up' ? 'text-green-500' : 'text-muted-foreground'}`}
              onClick={() => sendFeedback('up')}
              aria-label="Helpful"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="ghost" size="icon" className={`h-7 w-7 ${feedback === 'down' ? 'text-destructive' : 'text-muted-foreground'}`}
              onClick={() => sendFeedback('down')}
              aria-label="Not helpful"
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground" onClick={copyContent}>
              {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
            </Button>
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-4 h-4 text-secondary-foreground" />
        </div>
      )}
    </div>
  );
};
