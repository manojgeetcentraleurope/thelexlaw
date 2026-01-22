import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface PageLayoutProps {
  children: ReactNode;
}

export const PageLayout = ({ children }: PageLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <WhatsAppButton />
      
      {/* Footer */}
      <footer className="border-t bg-card/50 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 TheLexLaw India. AI-powered legal information.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            ⚖️ This platform provides general legal information, not legal advice. Consult a qualified advocate for personal matters.
          </p>
        </div>
      </footer>
    </div>
  );
};
