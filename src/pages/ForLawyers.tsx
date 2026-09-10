import { Link } from 'react-router-dom';
import { CheckCircle, Star, Zap, BarChart3, Shield, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageLayout } from '@/components/layout/PageLayout';
import { CheckoutDialog } from '@/components/payments/CheckoutDialog';
import { getPremiumStatus, RENEWAL_WINDOW_DAYS } from '@/lib/premiumStatus';
import { useCurrentLawyer } from '@/hooks/useCurrentLawyer';
import type { ProductSlug } from '@/lib/payments';

const plans: Array<{
  name: string;
  price: string;
  period: string;
  badge: string | null;
  features: string[];
  slug: ProductSlug;
  highlight: boolean;
}> = [
  {
    name: 'Monthly',
    price: '₹999',
    period: '/month',
    badge: null,
    features: ['AI Referrals', 'Priority Sort in Search', 'Premium Badge', 'Leads Dashboard'],
    slug: 'lawyer_premium_monthly',
    highlight: false,
  },
  {
    name: 'Yearly',
    price: '₹9,999',
    period: '/year',
    badge: '⭐ Best Value',
    features: ['All Monthly benefits', 'Save 17%', 'Priority support', 'Profile video'],
    slug: 'lawyer_premium_yearly',
    highlight: true,
  },
];

const faqs = [
  { q: 'How does AI referral work?', a: 'When users ask legal questions matching your specialization and city, our AI recommends your profile directly in the chat response.' },
  { q: 'When will my profile go live?', a: 'After verification (24-48 hours), your profile appears in the directory. Premium features activate immediately after payment.' },
  { q: 'Can I cancel anytime?', a: 'Yes, you can cancel your premium subscription anytime. Your profile remains active but without premium benefits.' },
  { q: 'What is the verification process?', a: 'We verify your Bar Council registration number, enrollment certificate, and cross-check with state bar council records.' },
  { q: 'How many referrals will I get?', a: 'This depends on your specialization and city demand. Premium members get 3-5x more referrals than free profiles.' },
];

const ForLawyers = () => {
  const { lawyer } = useCurrentLawyer();
  const premiumStatus = getPremiumStatus(lawyer);
  return (
    <PageLayout>
      {/* Hero */}
      <section className="gradient-hero py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="font-serif text-3xl md:text-5xl font-bold text-primary-foreground mb-6">
            Get Clients. Build Credibility. <span className="text-secondary">Grow Your Practice.</span>
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-6">
            TheLexLaw AI recommends you directly to users asking legal questions in your specialization and city.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8 text-sm">
            <span className="px-3 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground border border-primary-foreground/20">
              ✓ Free to register & verify
            </span>
            <span className="px-3 py-1 rounded-full bg-secondary/20 text-secondary border border-secondary/40 font-medium">
              Premium from ₹999/mo · ₹9,999/yr (save 17%)
            </span>
            <span className="px-3 py-1 rounded-full bg-primary-foreground/10 text-primary-foreground border border-primary-foreground/20">
              ✓ Cancel anytime
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/register-lawyer">
              <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base px-8 py-6">
                Register Free →
              </Button>
            </Link>
            <a href="#pricing">
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-base px-8 py-6">
                See Pricing
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-background">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground text-center mb-12">How It Works for Lawyers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, step: '1', title: 'Register Profile', desc: 'Create your free lawyer profile' },
              { icon: CheckCircle, step: '2', title: 'Get Verified', desc: 'Bar Council verification badge' },
              { icon: Star, step: '3', title: 'Upgrade Premium', desc: 'Unlock AI referral priority' },
              { icon: Zap, step: '4', title: 'Get Referrals', desc: 'AI recommends you to matching queries' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-14 h-14 rounded-xl gradient-hero flex items-center justify-center mx-auto mb-4">
                  <s.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <p className="text-xs font-bold text-secondary mb-1">STEP {s.step}</p>
                <h3 className="font-serif font-bold text-foreground mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 bg-muted/50 scroll-mt-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground text-center mb-3">Premium Plans</h2>
          <p className="text-center text-muted-foreground mb-12">Transparent pricing — no hidden fees. Registration & verification always free.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {plans.map((plan) => (
              <div key={plan.slug} className={`legal-card flex flex-col ${plan.highlight ? 'border-secondary ring-2 ring-secondary/20' : ''}`}>
                {plan.badge && <span className="text-xs font-bold text-secondary mb-2">{plan.badge}</span>}
                <h3 className="font-serif text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="text-3xl font-bold text-foreground mt-2">{plan.price}<span className="text-base font-normal text-muted-foreground">{plan.period}</span></p>
                <ul className="mt-6 space-y-3 flex-1">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-foreground">
                      <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                {premiumStatus.blocksCheckout ? (
                  <div className="w-full mt-6 rounded-md border border-secondary/40 bg-secondary/10 px-3 py-2.5 text-center">
                    <p className="text-sm font-semibold text-foreground">Premium active</p>
                    <p className="text-xs text-muted-foreground">
                      Until {premiumStatus.endDateLabel} · renewal opens {RENEWAL_WINDOW_DAYS} days before
                    </p>
                  </div>
                ) : (
                  <CheckoutDialog
                    productSlug={plan.slug}
                    lawyerId={lawyer?.id}
                    defaultEmail={lawyer?.email ?? ''}
                    defaultName={lawyer?.name}
                    defaultPhone={lawyer?.phone ?? ''}
                    title={`${premiumStatus.isExpiringSoon ? 'Renew' : 'Subscribe'} — ${plan.name}`}
                    trigger={
                      <Button className={`w-full mt-6 ${plan.highlight ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' : ''}`}>
                        {premiumStatus.isExpiringSoon ? 'Renew via UPI' : 'Subscribe via UPI'}
                      </Button>
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-background">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-foreground text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqs.map((faq, i) => (
              <div key={i} className="legal-card">
                <h3 className="font-serif font-bold text-foreground mb-2">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 gradient-gold text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-serif text-2xl font-bold text-secondary-foreground mb-4">Ready to Grow Your Practice?</h2>
          <Link to="/register-lawyer">
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-6">
              Register Your Profile Free →
            </Button>
          </Link>
        </div>
      </section>
    </PageLayout>
  );
};

export default ForLawyers;
