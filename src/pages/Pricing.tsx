import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageLayout } from '@/components/layout/PageLayout';
import { CheckoutDialog } from '@/components/payments/CheckoutDialog';
import { getPremiumStatus, RENEWAL_WINDOW_DAYS } from '@/lib/premiumStatus';
import { isLawyerPremiumSlug, type ProductSlug } from '@/lib/payments';
import { useCurrentLawyer } from '@/hooks/useCurrentLawyer';
import { Link } from 'react-router-dom';

const Pricing = () => {
  const { lawyer } = useCurrentLawyer();
  const premiumStatus = getPremiumStatus(lawyer);
  const lawyerPlans: Array<{
    name: string;
    price: string;
    period: string;
    slug: ProductSlug;
    features: string[];
    highlight: boolean;
  }> = [
    {
      name: 'Monthly',
      price: '₹999',
      period: '/month',
      slug: 'lawyer_premium_monthly',
      features: ['AI Referrals', 'Priority Sort', 'Premium Badge', 'Leads Dashboard'],
      highlight: false,
    },
    {
      name: 'Yearly',
      price: '₹9,999',
      period: '/year',
      slug: 'lawyer_premium_yearly',
      features: ['Save 17%', 'All Monthly benefits', 'Priority support', 'Profile video'],
      highlight: true,
    },
  ];

  const documents: Array<{ name: string; price: string; slug: ProductSlug; desc: string }> = [
    { name: 'Cheque Bounce Notice', price: '₹199', slug: 'doc_cheque_bounce', desc: 'Section 138 NI Act' },
    { name: 'RTI Application',      price: '₹99',  slug: 'doc_rti',           desc: 'Right to Information' },
    { name: 'General Legal Notice', price: '₹299', slug: 'doc_legal_notice',  desc: 'Customised draft' },
    { name: 'Rental Agreement',     price: '₹499', slug: 'doc_rental_agreement', desc: '11-month lease' },
  ];

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
          Simple, Transparent <span className="text-secondary">Pricing</span>
        </h1>
        <p className="text-muted-foreground text-center text-lg mb-12 max-w-2xl mx-auto">
          Pay securely via UPI to <code className="bg-muted px-1.5 py-0.5 rounded text-sm">8010742363@ybl</code>
        </p>

        {/* Free tier */}
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">For Individuals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="legal-card">
            <h3 className="font-serif text-xl font-bold text-foreground">Free</h3>
            <p className="text-3xl font-bold text-foreground mt-2">₹0</p>
            <ul className="mt-6 space-y-3">
              {['AI Legal Chat', 'IPC/CrPC Explorer', 'Bare Acts Library', 'Find Lawyers', 'WhatsApp consultations'].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link to="/chat"><Button variant="outline" className="w-full mt-6">Get Started Free</Button></Link>
          </div>
          <div className="legal-card border-secondary">
            <h3 className="font-serif text-xl font-bold text-foreground">Pay-per-document</h3>
            <p className="text-3xl font-bold text-foreground mt-2">₹99 – ₹499</p>
            <ul className="mt-6 space-y-3">
              {['Lawyer-vetted templates', 'Instant PDF download', 'Edit & re-download (7 days)', 'Refund if not delivered'].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link to="/tools"><Button className="w-full mt-6 bg-secondary text-secondary-foreground hover:bg-secondary/90">Browse documents</Button></Link>
          </div>
        </div>

        {/* Lawyer plans */}
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">For Lawyers & Law Firms</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {lawyerPlans.map((plan) => (
            <div
              key={plan.slug}
              className={`legal-card flex flex-col ${plan.highlight ? 'border-secondary ring-2 ring-secondary/20' : ''}`}
            >
              {plan.highlight && <span className="text-xs font-bold text-secondary mb-1">⭐ Best Value</span>}
              <h3 className="font-serif text-xl font-bold text-foreground">{plan.name}</h3>
              <p className="text-3xl font-bold text-foreground mt-2">
                {plan.price}
                <span className="text-base font-normal text-muted-foreground">{plan.period}</span>
              </p>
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
                  lawyerId={isLawyerPremiumSlug(plan.slug) ? lawyer?.id : undefined}
                  defaultEmail={lawyer?.email ?? ''}
                  defaultName={lawyer?.name}
                  defaultPhone={lawyer?.phone ?? ''}
                  title={`${premiumStatus.isExpiringSoon ? 'Renew' : 'Subscribe'} — ${plan.name}`}
                  trigger={
                    <Button
                      className={`w-full mt-6 ${plan.highlight ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' : ''}`}
                    >
                      {premiumStatus.isExpiringSoon ? 'Renew via UPI' : 'Subscribe via UPI'}
                    </Button>
                  }
                />
              )}
            </div>
          ))}
        </div>

        {/* Document quick checkout */}
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">Pay-per-document</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {documents.map((d) => (
            <div key={d.slug} className="legal-card flex flex-col">
              <h3 className="font-semibold text-base">{d.name}</h3>
              <p className="text-xs text-muted-foreground mb-3">{d.desc}</p>
              <p className="text-2xl font-bold text-primary mt-auto">{d.price}</p>
              <CheckoutDialog
                productSlug={d.slug}
                title={`Buy — ${d.name}`}
                trigger={<Button size="sm" variant="outline" className="w-full mt-3">Buy</Button>}
              />
            </div>
          ))}
        </div>
      </div>
    </PageLayout>
  );
};

export default Pricing;
