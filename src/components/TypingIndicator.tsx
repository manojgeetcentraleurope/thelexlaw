import { Scale } from 'lucide-react';

export const TypingIndicator = () => {
  return (
    <div className="flex gap-3 animate-fade-in">
      <div className="flex-shrink-0 w-9 h-9 rounded-full gradient-hero flex items-center justify-center shadow-gold">
        <Scale className="w-4 h-4 text-primary-foreground" />
      </div>
      
      <div className="chat-bubble-assistant flex items-center gap-1 py-4">
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  );
};
