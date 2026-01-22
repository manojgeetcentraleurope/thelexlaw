import { Scale, RotateCcw, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  onClearChat: () => void;
  hasMessages: boolean;
  hasDocument: boolean;
}

export const Header = ({ onClearChat, hasMessages, hasDocument }: HeaderProps) => {
  return (
    <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-hero flex items-center justify-center shadow-gold">
            <Scale className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold text-foreground leading-tight">
              Law-GPT <span className="text-secondary">India</span>
            </h1>
            <p className="text-xs text-muted-foreground">AI Legal Assistant</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasDocument && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary/10 rounded-full">
              <FileText className="w-3.5 h-3.5 text-secondary" />
              <span className="text-xs font-medium text-secondary">Doc loaded</span>
            </div>
          )}
          
          {hasMessages && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearChat}
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              New Chat
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};
