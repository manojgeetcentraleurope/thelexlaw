import { User, Scale } from 'lucide-react';
import type { Message } from '@/hooks/useLegalChat';
import { LawyerRecommendations } from './LawyerRecommendations';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === 'user';

  // Simple markdown-like formatting for assistant responses
  const formatContent = (content: string) => {
    if (isUser) return content;

    // Split by double newlines for paragraphs
    return content.split('\n').map((line, i) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={i} className="font-serif font-bold text-foreground mt-4 mb-2 text-base">{line.slice(4)}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={i} className="font-serif font-bold text-foreground mt-5 mb-2 text-lg">{line.slice(3)}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={i} className="font-serif font-bold text-foreground mt-6 mb-3 text-xl">{line.slice(2)}</h2>;
      }
      
      // Bold text with **
      if (line.includes('**')) {
        const parts = line.split(/\*\*(.+?)\*\*/g);
        return (
          <p key={i} className="mb-2 leading-relaxed">
            {parts.map((part, j) => 
              j % 2 === 1 ? <strong key={j} className="font-semibold text-foreground">{part}</strong> : part
            )}
          </p>
        );
      }
      
      // Bullet points
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <li key={i} className="ml-4 mb-1 list-disc list-inside text-muted-foreground">
            {line.slice(2)}
          </li>
        );
      }
      
      // Numbered lists
      const numberedMatch = line.match(/^(\d+)\.\s(.+)/);
      if (numberedMatch) {
        return (
          <li key={i} className="ml-4 mb-1 list-decimal list-inside text-muted-foreground">
            {numberedMatch[2]}
          </li>
        );
      }

      // Empty lines as spacing
      if (line.trim() === '') {
        return <div key={i} className="h-2" />;
      }

      // Regular paragraphs
      return <p key={i} className="mb-2 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className={`flex gap-3 animate-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full gradient-hero flex items-center justify-center shadow-gold">
          <Scale className="w-4 h-4 text-primary-foreground" />
        </div>
      )}
      
      <div className={`max-w-[80%] ${isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}>
        <div className={isUser ? '' : 'prose prose-sm max-w-none'}>
          {formatContent(message.content)}
        </div>
        
        {/* Lawyer Recommendations */}
        {!isUser && message.lawyerRecommendation && (
          <LawyerRecommendations
            lawyers={message.lawyerRecommendation.lawyers}
            userQuery={message.lawyerRecommendation.query}
            analysis={message.lawyerRecommendation.analysis}
          />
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
