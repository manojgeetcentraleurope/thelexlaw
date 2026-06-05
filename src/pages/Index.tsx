import { HeroChatSection } from '@/components/home/HeroChatSection';
import { HowItWorks } from '@/components/home/HowItWorks';
import { UserTypeSelector } from '@/components/home/UserTypeSelector';
import { FeatureShowcase } from '@/components/home/FeatureShowcase';
import { SocialProof } from '@/components/home/SocialProof';
import { FreeToolsTeaser } from '@/components/home/FreeToolsTeaser';
import { ForLawyersCTA } from '@/components/home/ForLawyersCTA';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { SEOHead } from '@/components/seo/SEOHead';

const Index = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEOHead
        title="TheLexLaw India - AI Legal Assistant | Find Lawyers & Get Legal Help"
        description="India's first AI legal assistant. Ask legal questions in plain English or Hindi, get IPC/CrPC citations, and connect with verified advocates across India."
      />
      <Navbar />
      <main>
        <HeroChatSection />
        <HowItWorks />
        <FeatureShowcase />
        <SocialProof />
        <UserTypeSelector />
        <FreeToolsTeaser />
        <ForLawyersCTA />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
