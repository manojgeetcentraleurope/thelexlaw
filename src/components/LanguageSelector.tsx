import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { LANGUAGES, type LanguageCode } from '@/config/languages';
import { Globe, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Persona } from '@/config/personas';
import { getPersonaConfig } from '@/config/personas';

interface LanguageSelectorProps {
  open: boolean;
  onSelect: (code: LanguageCode) => void;
  persona: Persona;
  current?: LanguageCode;
  // If true, user must pick (no close button). Used on first-ever visit.
  required?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const LanguageSelector = ({
  open,
  onSelect,
  persona,
  current,
  required,
  onOpenChange,
}: LanguageSelectorProps) => {
  const cfg = getPersonaConfig(persona);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (required && !o) return; // block closing until a language is picked
        onOpenChange?.(o);
      }}
    >
      <DialogContent
        className={cn(
          'max-w-md p-0 gap-0 overflow-hidden',
          // shadcn's default Close uses an sr-only label — hide it via the >button child selector when required
          required && '[&>button]:hidden',
        )}
        onInteractOutside={(e) => required && e.preventDefault()}
        onEscapeKeyDown={(e) => required && e.preventDefault()}
        onPointerDownOutside={(e) => required && e.preventDefault()}
      >
        <DialogHeader className="px-5 pt-5 pb-3 border-b">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center shadow-gold">
              <Globe className="w-4 h-4 text-primary-foreground" />
            </div>
            <DialogTitle className="font-serif text-lg">
              Choose your language
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            {cfg.brandTitle} will reply in this language. You can change it anytime from the header.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGES.map((l) => {
              const active = l.code === current;
              return (
                <button
                  key={l.code}
                  onClick={() => onSelect(l.code)}
                  className={cn(
                    'flex items-center justify-between gap-2 min-h-[56px] px-3 py-2 rounded-lg border text-left transition-all',
                    active
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-secondary/50 hover:bg-muted/50',
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-base font-medium leading-tight truncate">{l.native}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{l.label}</div>
                  </div>
                  {active && <Check className="w-4 h-4 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
