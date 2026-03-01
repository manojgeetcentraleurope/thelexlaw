import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface PageLayoutProps {
  children: ReactNode;
  hideFooter?: boolean;
}

export const PageLayout = ({ children, hideFooter }: PageLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <WhatsAppButton />
      {!hideFooter && <Footer />}
    </div>
  );
};
