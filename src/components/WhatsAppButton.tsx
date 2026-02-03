import { MessageCircle } from 'lucide-react';

const PHONE_NUMBER = '+919910508972';
const WHATSAPP_MESSAGE = encodeURIComponent('Hi, I need urgent legal assistance. I found your contact on TheLexLaw.');

export const WhatsAppButton = () => {
  const whatsappUrl = `https://wa.me/${PHONE_NUMBER.replace('+', '')}?text=${WHATSAPP_MESSAGE}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 right-6 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#128C7E] text-white px-4 py-3 rounded-full shadow-elevated transition-all duration-300 hover:scale-105 group"
      aria-label="Contact via WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
      <span className="hidden group-hover:inline-block text-sm font-medium whitespace-nowrap">
        Need Legal Help?
      </span>
    </a>
  );
};
