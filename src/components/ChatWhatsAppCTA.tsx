import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import type { Persona } from '@/config/personas';
import { logKpiEvent } from '@/lib/kpi';

const PHONE_NUMBER = '919910508972';
const DELAY_MS = 30_000;

interface ChatWhatsAppCTAProps {
  persona: Persona;
}

/**
 * Mobile-only WhatsApp CTA. Docks as a sticky bar just above the input
 * (not a floating pill) so it never overlaps the disclaimer footer.
 * Appears after 30s for the 'client' persona only.
 */
export const ChatWhatsAppCTA = ({ persona }: ChatWhatsAppCTAProps) => {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (persona !== 'client') return;
    const t = setTimeout(() => {
      setVisible(true);
      logKpiEvent('whatsapp_cta_shown', { persona });
    }, DELAY_MS);
    return () => clearTimeout(t);
  }, [persona]);

  if (persona !== 'client' || !visible || dismissed) return null;

  const message = encodeURIComponent(
    'Hi, I was using TheLexLaw AI chat and need to speak with a lawyer.'
  );
  const url = `https://wa.me/${PHONE_NUMBER}?text=${message}`;

  return (
    <div className="md:hidden fixed bottom-[calc(env(safe-area-inset-bottom)+88px)] left-0 right-0 z-40 px-3 pointer-events-none animate-fade-in">
      <div className="pointer-events-auto mx-auto max-w-md flex items-stretch gap-2 bg-background/95 backdrop-blur border border-border rounded-full shadow-elevated p-1">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => logKpiEvent('whatsapp_cta_click', { persona })}
          className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-2.5 rounded-full transition-colors min-h-[44px] font-medium text-sm"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="whitespace-nowrap">Talk to a verified lawyer</span>
        </a>
        <button
          onClick={() => {
            setDismissed(true);
            logKpiEvent('whatsapp_cta_dismissed', { persona });
          }}
          aria-label="Dismiss"
          className="shrink-0 w-11 h-11 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};
