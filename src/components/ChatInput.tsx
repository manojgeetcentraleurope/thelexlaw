import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModeSelector, ChatMode } from './ModeSelector';
import { getPersonaConfig, type Persona } from '@/config/personas';
import { MAX_CHAT_MESSAGE_LENGTH } from '@/lib/chatSafety';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  onFileUpload?: (content: string, filename: string) => void;
  hasDocument?: boolean;
  documentName?: string;
  onClearDocument?: () => void;
  selectedMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  persona?: Persona;
}

export const ChatInput = ({
  onSend,
  isLoading,
  onFileUpload,
  hasDocument,
  documentName,
  onClearDocument,
  selectedMode,
  onModeChange,
  persona = 'client',
}: ChatInputProps) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const config = getPersonaConfig(persona);
  const showModeSelector = config.modes.length > 0;
  const placeholder = config.placeholders[selectedMode] ?? config.defaultPlaceholder;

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

  // Autofocus on desktop so users can type immediately without picking an example
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
      textareaRef.current?.focus();
    }
  }, []);

  return (
    <div className="border-t bg-card/80 backdrop-blur-sm px-3 py-2.5 sm:p-4">
      {/* Mode Selector — hidden for personas with no modes (client, firm has minimal) */}
      {showModeSelector && (
        <div className="flex items-center justify-between mb-3">
          <ModeSelector selectedMode={selectedMode} onModeChange={onModeChange} availableModes={config.modes} />
        </div>
      )}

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
            onChange={(e) => setInput(e.target.value.slice(0, MAX_CHAT_MESSAGE_LENGTH))}
            maxLength={MAX_CHAT_MESSAGE_LENGTH}
            aria-label="Your message"
            aria-describedby={input.length >= MAX_CHAT_MESSAGE_LENGTH * 0.9 ? 'chat-length-counter' : undefined}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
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
          aria-label="Send message"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {input.length >= MAX_CHAT_MESSAGE_LENGTH * 0.9 && (
        <p id="chat-length-counter" role="status" className="text-xs text-muted-foreground mt-1 text-right">
          {input.length.toLocaleString()} / {MAX_CHAT_MESSAGE_LENGTH.toLocaleString()} characters
        </p>
      )}

      <p className="hidden sm:block text-xs text-muted-foreground mt-2 text-center">
        {config.inputFooter}
      </p>
    </div>
  );
};
