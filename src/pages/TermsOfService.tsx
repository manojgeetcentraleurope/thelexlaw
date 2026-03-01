import { PageLayout } from '@/components/layout/PageLayout';

const TermsOfService = () => {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: January 2025</p>

        <div className="space-y-8 text-foreground">
          <section>
            <h2 className="font-serif text-xl font-bold">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground">By accessing TheLexLaw India, you agree to these Terms of Service. If you do not agree, please do not use our platform.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">2. Nature of Service</h2>
            <p className="text-muted-foreground font-semibold">TheLexLaw is NOT a law firm and does NOT provide legal advice. Our AI-powered platform provides general legal information and connects users with qualified advocates. All AI responses are for educational and informational purposes only.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">3. User Responsibilities</h2>
            <p className="text-muted-foreground">Users must provide accurate information, not misuse the platform, and understand that AI responses do not constitute legal advice. Always consult a qualified advocate for specific legal matters.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">4. Lawyer Responsibilities</h2>
            <p className="text-muted-foreground">Registered lawyers must provide accurate Bar Council credentials, maintain professional standards, and respond to referred clients promptly. False registration may result in permanent removal.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">5. Payment Terms</h2>
            <p className="text-muted-foreground">Premium lawyer subscriptions are billed as per the chosen plan (Monthly/Quarterly/Annual). Refunds are available within 7 days of purchase if no AI referrals have been made.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">6. Intellectual Property</h2>
            <p className="text-muted-foreground">All content, including AI-generated responses, tool designs, and platform features, is the intellectual property of TheLexLaw India.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">7. Dispute Resolution</h2>
            <p className="text-muted-foreground">Any disputes arising from the use of TheLexLaw shall be governed by Indian law and subject to the exclusive jurisdiction of courts in New Delhi, India.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">8. Contact</h2>
            <p className="text-muted-foreground">For questions about these terms, contact: legal@thelexlaw.com</p>
          </section>
        </div>
      </div>
    </PageLayout>
  );
};

export default TermsOfService;
