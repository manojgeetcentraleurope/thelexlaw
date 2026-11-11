import { useEffect, useState } from 'react';
import { Menu, MessageSquarePlus, Sparkles, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ChatHistorySidebar } from './ChatHistorySidebar';
import type { PersonaConfig } from '@/config/personas';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface MobileHistoryDrawerProps {
  config: PersonaConfig;
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onClearChat: () => void;
  onSendPrompt: (prompt: string) => void;
  isLoading: boolean;
  refreshKey: number;
  quickPrompts?: string[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export const MobileHistoryDrawer = ({
  config,
  activeSessionId,
  onSelectSession,
  onClearChat,
  onSendPrompt,
  isLoading,
  refreshKey,
  quickPrompts,
  open: openProp,
  onOpenChange,
  hideTrigger,
}: MobileHistoryDrawerProps) => {
  const { user, loading: authLoading } = useAuth();
  const [openState, setOpenState] = useState(false);
  const open = openProp !== undefined ? openProp : openState;
  const setOpen = (v: boolean) => {
    if (openProp === undefined) setOpenState(v);
    onOpenChange?.(v);
  };

  // Edge-swipe gesture: open drawer when user starts touch within 20px of left edge and swipes right >60px
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t.clientX <= 20) {
        startX = t.clientX;
        startY = t.clientY;
        tracking = true;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!tracking) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dx > 60 && dy < 40) {
        setOpen(true);
        tracking = false;
      }
    };
    const onTouchEnd = () => { tracking = false; };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

  const handleSelect = (id: string) => {
    onSelectSession(id);
    setOpen(false);
  };

  const handleNew = () => {
    onClearChat();
    setOpen(false);
  };

  const handlePrompt = (p: string) => {
    onSendPrompt(p);
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      {!hideTrigger && (
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="h-11 gap-1.5 px-2 md:hidden" aria-label="Open chat history">
            <Menu className="w-4 h-4" />
            <span className="text-xs">Chats</span>
          </Button>
        </SheetTrigger>
      )}
      <SheetContent side="left" className="w-[85vw] max-w-sm p-0 flex flex-col">
        <SheetHeader className="p-4 border-b text-left">
          <SheetTitle className="font-serif text-base">{config.brandTitle}</SheetTitle>
          <p className="text-xs text-muted-foreground">{config.brandSubtitle}</p>
        </SheetHeader>

        <div className="p-3">
          <Button variant="outline" className="w-full justify-start gap-2 text-sm" onClick={handleNew}>
            <MessageSquarePlus className="w-4 h-4" /> New Chat
          </Button>
        </div>

        <div className="px-3 pb-4 overflow-y-auto flex-1 space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
              <History className="w-3 h-3" /> Recent Chats
            </p>
            {!authLoading && !user && (
              <p className="text-xs text-muted-foreground mb-3">
                Saved on this phone only. Sign in to keep it across devices.{' '}
                <Link to="/sign-in" className="text-primary underline" onClick={() => setOpen(false)}>Sign in</Link>
              </p>
            )}
            <ChatHistorySidebar
              activeSessionId={activeSessionId}
              onSelectSession={handleSelect}
              refreshKey={refreshKey}
            />
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Quick Prompts
            </p>
            <div className="space-y-1">
              {(quickPrompts ?? config.quickPrompts).map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handlePrompt(prompt)}
                  disabled={isLoading}
                  className="w-full text-left text-xs px-3 py-2 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
