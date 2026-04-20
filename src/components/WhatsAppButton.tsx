import { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const PHONE_NUMBER = '919910508972';

const getContextMessage = (pathname: string): string => {
  if (pathname.startsWith('/lawyer/')) return 'Hi, I found a lawyer on TheLexLaw and need legal assistance.';
  if (pathname.includes('/cheque-bounce')) return 'Hi, I need help with a cheque bounce case.';
  if (pathname.includes('/bail')) return 'Hi, I need help with a bail matter.';
  if (pathname.includes('/fir')) return 'Hi, I need help understanding my FIR.';
  if (pathname.includes('/tools')) return 'Hi, I need help with a legal document.';
  if (pathname === '/chat') return 'Hi, I was using TheLexLaw AI chat and need further assistance.';
  return 'Hi, I need legal assistance. I found you on TheLexLaw.';
};

export const WhatsAppButton = () => {
  const [visible, setVisible] = useState(false);
  const [tooltipShown, setTooltipShown] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const location = useLocation();

  // Hidden inside /chat — the chat screen has its own contextual CTA (ChatWhatsAppCTA)
  const isChatRoute = location.pathname === '/chat';

  useEffect(() => {
    if (isChatRoute) return;
    const timer = setTimeout(() => setVisible(true), 30000);
    const handleScroll = () => {
      const scrolled = window.scrollY / (document.body.scrollHeight - window.innerHeight);
      if (scrolled > 0.5) setVisible(true);
    };
    window.addEventListener('scroll', handleScroll);
    return () => { clearTimeout(timer); window.removeEventListener('scroll', handleScroll); };
  }, [isChatRoute]);

  useEffect(() => {
    if (visible && !tooltipShown) {
      setShowTooltip(true);
      setTooltipShown(true);
      const t = setTimeout(() => setShowTooltip(false), 5000);
      return () => clearTimeout(t);
    }
  }, [visible, tooltipShown]);

  if (isChatRoute || !visible) return null;

  const message = encodeURIComponent(getContextMessage(location.pathname));
  const url = `https://wa.me/${PHONE_NUMBER}?text=${message}`;

  return (
    <div className="fixed bottom-24 right-6 z-40">
      {showTooltip && (
        <div className="absolute bottom-full right-0 mb-2 bg-foreground text-background text-xs px-3 py-2 rounded-lg shadow-lg whitespace-nowrap flex items-center gap-2">
          Chat with us on WhatsApp
          <button onClick={() => setShowTooltip(false)}><X className="w-3 h-3" /></button>
        </div>
      )}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-3 rounded-full shadow-elevated transition-all duration-300 hover:scale-105 group"
        aria-label="Contact via WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="hidden group-hover:inline-block text-sm font-medium whitespace-nowrap">
          Need Legal Help?
        </span>
      </a>
    </div>
  );
};
