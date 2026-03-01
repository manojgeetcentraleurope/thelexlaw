import { PageLayout } from '@/components/layout/PageLayout';
import { AlertTriangle } from 'lucide-react';

const Disclaimer = () => {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center gap-3 mb-8">
          <AlertTriangle className="w-8 h-8 text-destructive" />
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground">Disclaimer</h1>
        </div>

        <div className="space-y-8">
          <div className="legal-card border-destructive/30 bg-destructive/5">
            <h2 className="font-serif text-xl font-bold text-foreground mb-3">AI Disclaimer</h2>
            <p className="text-foreground leading-relaxed">
              Information provided by TheLexLaw AI is for <strong>general educational and informational purposes only</strong>. It does not constitute legal advice, and no attorney-client relationship is created through the use of this platform.
            </p>
          </div>

          <div className="legal-card">
            <h2 className="font-serif text-xl font-bold text-foreground mb-3">Not a Substitute for Legal Advice</h2>
            <p className="text-muted-foreground leading-relaxed">
              The AI-generated responses, legal tools, and document templates on TheLexLaw are not a substitute for professional legal advice. Laws and their interpretation vary based on specific facts and circumstances. Always consult a qualified, licensed advocate for your specific legal situation.
            </p>
          </div>

          <div className="legal-card">
            <h2 className="font-serif text-xl font-bold text-foreground mb-3">Accuracy of Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              While we strive to provide accurate and up-to-date legal information, we make no warranties or guarantees about the completeness, reliability, or accuracy of the AI-generated content. Indian laws are subject to frequent amendments, and the AI may not always reflect the most recent changes.
            </p>
          </div>

          <div className="legal-card">
            <h2 className="font-serif text-xl font-bold text-foreground mb-3">Lawyer Directory</h2>
            <p className="text-muted-foreground leading-relaxed">
              TheLexLaw's lawyer directory and AI referral system are informational services. We verify basic credentials but do not guarantee the quality of legal services provided by any listed advocate. Users should conduct their own due diligence before engaging any lawyer.
            </p>
          </div>

          <div className="legal-card">
            <h2 className="font-serif text-xl font-bold text-foreground mb-3">Always Consult a Qualified Advocate</h2>
            <p className="text-foreground leading-relaxed font-semibold">
              For any legal matter — criminal, civil, family, property, or otherwise — always consult a qualified advocate who is enrolled with the Bar Council of India. Do not rely solely on AI-generated information for making legal decisions.
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Disclaimer;
