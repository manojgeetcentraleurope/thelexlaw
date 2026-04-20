import { useState } from 'react';
import { Share2, Download, Link2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportChatToPdf, buildShareText } from '@/lib/exportChat';
import { logKpiEvent } from '@/lib/kpi';
import type { Message } from '@/hooks/useLegalChat';
import type { Persona } from '@/config/personas';

interface ShareExportMenuProps {
  messages: Message[];
  persona: Persona;
  disabled?: boolean;
}

export const ShareExportMenu = ({ messages, persona, disabled }: ShareExportMenuProps) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const empty = messages.length === 0;

  const handleExport = () => {
    exportChatToPdf(messages, persona);
    logKpiEvent('chat_exported', { persona, from: 'menu', to: 'pdf' });
    toast({ title: 'PDF downloaded', description: 'Your chat transcript was saved.' });
  };

  const handleShare = async () => {
    const text = buildShareText(messages);
    const shareData = {
      title: 'TheLexLaw — Legal Q&A',
      text,
      url: 'https://thelexlaw.com',
    };
    try {
      if (navigator.share && navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        logKpiEvent('chat_exported', { persona, from: 'menu', to: 'share' });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast({ title: 'Copied to clipboard', description: 'Paste anywhere to share.' });
        logKpiEvent('chat_exported', { persona, from: 'menu', to: 'clipboard' });
      }
    } catch {
      // user cancelled — silent
    }
  };

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: 'Link copied' });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 md:h-8 md:w-8"
          disabled={disabled || empty}
          aria-label="Share or export chat"
          title={empty ? 'Start a chat to share or export' : 'Share or export'}
        >
          <Share2 className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={handleExport} className="cursor-pointer gap-2">
          <Download className="w-4 h-4" />
          <span>Download PDF</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleShare} className="cursor-pointer gap-2">
          <Share2 className="w-4 h-4" />
          <span>Share snippet</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer gap-2">
          {copied ? <Check className="w-4 h-4 text-primary" /> : <Link2 className="w-4 h-4" />}
          <span>Copy link</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
