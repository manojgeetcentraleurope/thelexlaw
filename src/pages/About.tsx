import { PageLayout } from '@/components/layout/PageLayout';
import { Scale, Target, Eye, AlertTriangle, Users } from 'lucide-react';

const About = () => {
  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-8">
          About <span className="text-secondary">TheLexLaw</span>
        </h1>

        {/* Founder */}
        <section className="legal-card mb-8">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="w-24 h-24 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
              <Scale className="w-10 h-10 text-secondary" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-foreground mb-2">[FOUNDER NAME]</h2>
              <p className="text-muted-foreground leading-relaxed">[FOUNDER STORY] - Placeholder for founder bio. Share your journey of building TheLexLaw and what inspired you to make legal help accessible to every Indian.</p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="legal-card">
            <Target className="w-8 h-8 text-secondary mb-3" />
            <h3 className="font-serif text-lg font-bold text-foreground mb-2">Our Mission</h3>
            <p className="text-muted-foreground">Making legal help accessible to every Indian through AI-powered assistance and verified lawyer connections.</p>
          </div>
          <div className="legal-card">
            <Eye className="w-8 h-8 text-secondary mb-3" />
            <h3 className="font-serif text-lg font-bold text-foreground mb-2">Our Vision</h3>
            <p className="text-muted-foreground">An India where no one suffers injustice because they couldn't afford or find a good lawyer.</p>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="legal-card border-destructive/30 bg-destructive/5 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-serif text-lg font-bold text-foreground mb-2">What We Are NOT</h3>
              <p className="text-muted-foreground">We are not a law firm. We do not provide legal advice. We connect people with legal information and qualified advocates. Always consult a licensed advocate for your specific legal matters.</p>
            </div>
          </div>
        </div>

        {/* Team */}
        <section className="mb-8">
          <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Our Team</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {['Team Member 1', 'Team Member 2', 'Team Member 3'].map((name, i) => (
              <div key={i} className="legal-card text-center">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                  <Users className="w-8 h-8 text-muted-foreground" />
                </div>
                <h4 className="font-semibold text-foreground">{name}</h4>
                <p className="text-xs text-muted-foreground">Designation</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section className="legal-card text-center">
          <h3 className="font-serif text-lg font-bold text-foreground mb-2">Get in Touch</h3>
          <p className="text-muted-foreground">📧 contact@thelexlaw.com · 📱 WhatsApp: +91 99105 08972 · 📍 India</p>
        </section>
      </div>
    </PageLayout>
  );
};

export default About;
