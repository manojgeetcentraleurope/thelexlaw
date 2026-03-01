import { PageLayout } from '@/components/layout/PageLayout';

const PrivacyPolicy = () => {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-12 prose prose-slate dark:prose-invert max-w-none">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-8">Last updated: January 2025</p>

        <div className="space-y-8 text-foreground">
          <section>
            <h2 className="font-serif text-xl font-bold">1. Introduction</h2>
            <p className="text-muted-foreground">TheLexLaw India ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information when you use our AI Legal Assistant platform at thelexlaw.lovable.app.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">2. Information We Collect</h2>
            <p className="text-muted-foreground"><strong>Personal Information:</strong> Name, email, phone number when you register or contact us.</p>
            <p className="text-muted-foreground"><strong>Usage Data:</strong> Chat queries, tool usage, pages visited, device information.</p>
            <p className="text-muted-foreground"><strong>Lawyer Profiles:</strong> Professional details, Bar Council ID, specializations for registered lawyers.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">3. How We Use Your Data</h2>
            <p className="text-muted-foreground">To provide AI-powered legal information, match you with relevant lawyers, improve our services, and communicate important updates. We do not sell your personal data to third parties.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">4. Data Storage & Security</h2>
            <p className="text-muted-foreground">Your data is stored on secure servers with encryption. We implement industry-standard security measures in compliance with the Information Technology Act, 2000 and IT Rules, 2011.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">5. Cookies</h2>
            <p className="text-muted-foreground">We use essential cookies for functionality and analytics cookies to improve user experience. You can disable cookies in your browser settings.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">6. Your Rights</h2>
            <p className="text-muted-foreground">You have the right to access, correct, or delete your personal data. Contact us at privacy@thelexlaw.com for any data-related requests.</p>
          </section>

          <section>
            <h2 className="font-serif text-xl font-bold">7. Contact</h2>
            <p className="text-muted-foreground">For privacy concerns, contact: privacy@thelexlaw.com</p>
          </section>
        </div>
      </div>
    </PageLayout>
  );
};

export default PrivacyPolicy;
