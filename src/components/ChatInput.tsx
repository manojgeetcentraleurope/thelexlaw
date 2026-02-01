import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModeSelector, ChatMode } from './ModeSelector';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onFileUpload?: (content: string, filename: string) => void;
  hasDocument?: boolean;
  documentName?: string;
  onClearDocument?: () => void;
  selectedMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const placeholders: Record<ChatMode, string> = {
  beginner: "Describe your case in any way you can... (e.g., 'My client got a cheating case, I have the FIR, what do I do?')",
  practice: "Enter case facts to simulate courtroom debate... (e.g., 'My client is accused under Section 420 IPC for cheating')",
  strategy: "Describe your case for strategic analysis... (e.g., 'What's the best defense for a property dispute case?')",
  quiz: "Ask to test your knowledge... (e.g., 'Quiz me on CrPC provisions for bail')",
};

export const ChatInput = ({ 
  onSend, 
  isLoading, 
  onFileUpload,
  hasDocument,
  documentName,
  onClearDocument,
  selectedMode,
  onModeChange,
}: ChatInputProps) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onFileUpload) return;

    try {
      const text = await file.text();
      onFileUpload(text, file.name);
    } catch (err) {
      console.error('Failed to read file:', err);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
    }
  }, [input]);

  return (
    <div className="border-t bg-card/80 backdrop-blur-sm p-4">
      {/* Mode Selector */}
      <div className="flex items-center justify-between mb-3">
        <ModeSelector selectedMode={selectedMode} onModeChange={onModeChange} />
      </div>

      {hasDocument && (
        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
          <Paperclip className="w-4 h-4 text-secondary" />
          <span className="flex-1 truncate">Reference: {documentName}</span>
          <button 
            onClick={onClearDocument}
            className="p-1 hover:bg-muted rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      
      <div className="flex gap-3 items-end">
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.doc,.docx,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        
        <Button
          variant="outline"
          size="icon"
          className="flex-shrink-0 h-10 w-10"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          title="Upload legal document for reference"
        >
          <Paperclip className="w-4 h-4" />
        </Button>

        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholders[selectedMode]}
            className="min-h-[44px] max-h-[150px] resize-none pr-4 py-3"
            disabled={isLoading}
            rows={1}
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          className="flex-shrink-0 h-10 w-10 gradient-hero shadow-gold hover:opacity-90 transition-opacity"
          size="icon"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
      
      <p className="text-xs text-muted-foreground mt-2 text-center">
        LexMentor AI helps you practice and prepare. Always verify with primary sources.
      </p>
    </div>
  );
};
