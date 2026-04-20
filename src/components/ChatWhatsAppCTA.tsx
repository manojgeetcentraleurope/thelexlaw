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
 * Mobile-only floating WhatsApp CTA shown inside /chat.
 * Appears after 30s, but ONLY for the 'client' persona — lawyers/students/firms
 * have their own conversion flows and would find this noisy.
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
    <div className="md:hidden fixed bottom-24 right-4 z-40 animate-fade-in">
      <button
        onClick={() => setDismissed(true)}
        aria-label="Dismiss WhatsApp prompt"
        className="absolute -top-2 -right-2 bg-background border border-border rounded-full w-5 h-5 flex items-center justify-center shadow-sm"
      >
        <X className="w-3 h-3" />
      </button>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => logKpiEvent('whatsapp_cta_click', { persona })}
        className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-3 rounded-full shadow-elevated transition-all min-h-[44px]"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="text-sm font-medium whitespace-nowrap">Talk to a lawyer</span>
      </a>
    </div>
  );
};
