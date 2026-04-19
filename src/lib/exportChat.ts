import jsPDF from 'jspdf';
import type { Message } from '@/hooks/useLegalChat';
import type { Persona } from '@/config/personas';
import { getPersonaConfig } from '@/config/personas';

const PAGE_MARGIN = 15;
const LINE_HEIGHT = 5.5;
const PAGE_WIDTH = 210; // A4 mm
const PAGE_HEIGHT = 297;
const CONTENT_WIDTH = PAGE_WIDTH - PAGE_MARGIN * 2;

/**
 * Strip markdown to plain text for PDF rendering.
 * jsPDF doesn't render markdown; we keep it readable.
 */
const stripMarkdown = (md: string): string =>
  md
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/```/g, '').trim())
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/^[-*+]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export function exportChatToPdf(
  messages: Message[],
  persona: Persona,
  title = 'TheLexLaw Chat Transcript'
): void {
  if (messages.length === 0) return;

  const config = getPersonaConfig(persona);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = PAGE_MARGIN;

  // ---- Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(30, 64, 175); // primary deep blue
  doc.text(title, PAGE_MARGIN, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100);
  const subtitle = `${config.brandTitle} • ${new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })}`;
  doc.text(subtitle, PAGE_MARGIN, y);
  y += 4;

  // Divider
  doc.setDrawColor(220);
  doc.line(PAGE_MARGIN, y, PAGE_WIDTH - PAGE_MARGIN, y);
  y += 6;

  // ---- Messages
  const checkPageBreak = (needed: number) => {
    if (y + needed > PAGE_HEIGHT - PAGE_MARGIN) {
      doc.addPage();
      y = PAGE_MARGIN;
    }
  };

  messages.forEach((msg, idx) => {
    const isUser = msg.role === 'user';
    const label = isUser ? 'You' : config.brandTitle;

    checkPageBreak(10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(isUser ? 0 : 30, isUser ? 0 : 64, isUser ? 0 : 175);
    doc.text(label, PAGE_MARGIN, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(40);

    const body = stripMarkdown(msg.content);
    const lines = doc.splitTextToSize(body, CONTENT_WIDTH) as string[];

    lines.forEach((line) => {
      checkPageBreak(LINE_HEIGHT);
      doc.text(line, PAGE_MARGIN, y);
      y += LINE_HEIGHT;
    });

    if (idx < messages.length - 1) {
      y += 3;
      doc.setDrawColor(240);
      checkPageBreak(2);
      doc.line(PAGE_MARGIN, y, PAGE_WIDTH - PAGE_MARGIN, y);
      y += 4;
    }
  });

  // ---- Footer (last page)
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(
      `${config.disclaimer}  •  Page ${i} of ${pageCount}  •  thelexlaw.com`,
      PAGE_WIDTH / 2,
      PAGE_HEIGHT - 8,
      { align: 'center' }
    );
  }

  const filename = `thelexlaw-chat-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}

/**
 * Build a shareable text snippet for the Web Share API / clipboard.
 */
export function buildShareText(messages: Message[]): string {
  const lines = messages.slice(0, 6).map((m) => {
    const who = m.role === 'user' ? 'Q' : 'A';
    const text = stripMarkdown(m.content).slice(0, 280);
    return `${who}: ${text}`;
  });
  return [
    'Legal Q&A from TheLexLaw AI:',
    '',
    ...lines,
    '',
    'Get free legal help → https://thelexlaw.com',
  ].join('\n');
}
