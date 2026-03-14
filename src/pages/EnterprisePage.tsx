import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Check } from 'lucide-react';

const features = [
  { emoji: '👥', title: 'Multi-User Team Accounts', description: 'Add unlimited team members. Role-based access control. Shared workspace and case library.' },
  { emoji: '📊', title: 'Compliance Calendar', description: 'Never miss a deadline. Automated reminders for GST, TDS, MCA, and all regulatory filings.' },
  { emoji: '🔍', title: 'Bulk Legal Research', description: 'Research across thousands of cases simultaneously. Export reports. API access for integration.' },
  { emoji: '🔒', title: 'Enterprise Security', description: 'Bank-grade encryption. SOC 2 compliant. Data residency in India. GDPR ready.' },
  { emoji: '🎨', title: 'White-Label Options', description: "Customize with your firm's branding. Custom domain. Remove TheLexLaw branding." },
  { emoji: '📞', title: 'Priority Support', description: 'Dedicated account manager. 24/7 priority email support. Onboarding assistance.' },
];

const pricingTiers = [
  {
    name: 'Starter',
    badge: 'Most Popular',
    price: '₹4,999',
    period: '/month',
    billed: 'or ₹49,990/year (save 17%)',
    users: 'Up to 5 team members',
    features: [
      'All AI modes (Practice, Strategy, Quiz, Study)',
      'Unlimited queries',
      '100 document generations/month',
      'Shared case library',
      'Email support',
    ],
    highlighted: true,
    ctaText: 'Start Free Trial',
  },
  {
    name: 'Professional',
    price: '₹9,999',
    period: '/month',
    billed: 'or ₹99,990/year (save 17%)',
    users: 'Up to 15 team members',
    features: [
      'Everything in Starter, plus:',
      'Compliance calendar',
      '500 document generations/month',
      'API access',
      'Priority email support',
      'Onboarding call',
    ],
    highlighted: false,
    ctaText: 'Start Free Trial',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: ' Pricing',
    billed: 'Contact sales for quote',
    users: 'Unlimited team members',
    features: [
      'Everything in Professional, plus:',
      'White-label options',
      'Custom integrations',
      'Dedicated account manager',
      '24/7 phone support',
      'Custom SLA',
    ],
    highlighted: false,
    ctaText: 'Contact Sales',
  },
];

const testimonials = [
  { quote: 'TheLexLaw has transformed how our firm handles legal research. What used to take hours now takes minutes.', name: 'Sharma & Associates', title: 'Managing Partner', city: 'Mumbai' },
  { quote: 'The compliance calendar alone saved us from missing critical deadlines. Absolutely essential for any modern law firm.', name: 'Verma Legal Partners', title: 'Senior Partner', city: 'Delhi' },
  { quote: 'Our team productivity increased by 40% after switching to TheLexLaw. The AI research tools are phenomenal.', name: 'Kapoor & Co.', title: 'Partner', city: 'Bangalore' },
];

const faqs = [
  { q: 'How does the free trial work?', a: '14 days, full access to all features, no credit card required. Cancel anytime.' },
  { q: 'Can we upgrade or downgrade plans?', a: 'Yes, change plans anytime. Prorated billing applies.' },
  { q: 'Is our data secure?', a: 'Bank-grade encryption, SOC 2 compliant, data stored in India, GDPR ready.' },
  { q: 'Do you offer discounts for annual billing?', a: 'Yes, save 17% with annual billing.' },
  { q: 'Can we get a custom plan?', a: 'Yes, Enterprise plans are fully customizable. Contact sales.' },
];

const EnterprisePage = () => {
  const navigate = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', teamSize: '' });

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from('contacts').insert({
        name: form.name.trim().slice(0, 200),
        email: form.email.trim().slice(0, 254),
        phone: form.phone.trim().slice(0, 20) || null,
        subject: 'Enterprise Demo Request',
        message: `Company: ${form.company.trim().slice(0, 200)}\nTeam Size: ${form.teamSize.trim().slice(0, 50)}`,
      });
      if (error) throw error;
      toast({ title: 'Demo requested!', description: "We'll contact you within 24 hours." });
      setDemoOpen(false);
      setForm({ name: '', email: '', phone: '', company: '', teamSize: '' });
    } catch {
      toast({ title: 'Error', description: 'Could not submit. Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-sm h-16 flex items-center justify-between px-4 md:px-8">
        <Link to="/" className="font-bold text-xl text-foreground">TheLexLaw</Link>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/chat')}>Sign In</Button>
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white" onClick={() => setDemoOpen(true)}>Book Demo</Button>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-purple-50 to-background">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="font-bold text-3xl sm:text-4xl md:text-5xl text-foreground mb-6">
            TheLexLaw for Law Firms & Corporate Teams
          </motion.h1>
          <p className="text-lg md:text-2xl text-muted-foreground mb-10 max-w-3xl mx-auto">
            Empower your legal team with AI-powered research and collaboration
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white py-4 px-8 text-base font-semibold" onClick={() => navigate('/register-lawyer')}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50 py-4 px-8 text-base font-semibold" onClick={() => setDemoOpen(true)}>
              Book a Demo
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-4">14-day free trial • No credit card required • Cancel anytime</p>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4">
        <h2 className="font-bold text-3xl text-center text-foreground mt-20 mb-12">Everything your legal team needs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {features.map((f, i) => (
            <Card key={i} className="p-6 bg-card border border-border rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 text-center">
              <span className="text-5xl block mb-4">{f.emoji}</span>
              <h3 className="font-semibold text-xl text-foreground mb-2">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4">
        <h2 className="font-bold text-3xl text-center text-foreground mt-20 mb-12">Simple, Transparent Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {pricingTiers.map((tier, i) => (
            <Card key={i} className={`p-6 md:p-8 bg-card rounded-2xl shadow-lg relative flex flex-col ${tier.highlighted ? 'border-2 border-purple-600 ring-2 ring-purple-100' : 'border border-border'}`}>
              {tier.badge && (
                <span className="absolute -top-3 right-4 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">{tier.badge}</span>
              )}
              <h3 className="font-bold text-xl text-foreground mb-1">{tier.name}</h3>
              <div className="mb-1">
                <span className="font-bold text-3xl text-foreground">{tier.price}</span>
                <span className="text-muted-foreground text-sm">{tier.period}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{tier.billed}</p>
              <p className="text-sm text-muted-foreground mb-6">{tier.users}</p>
              <ul className="space-y-2 mb-auto">
                {tier.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-foreground/80">
                    <Check className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className={`w-full mt-8 min-h-[48px] font-semibold ${tier.highlighted ? 'bg-purple-600 hover:bg-purple-700 text-white' : tier.name === 'Enterprise' ? 'border-purple-600 text-purple-600 hover:bg-purple-50' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
                variant={tier.name === 'Enterprise' ? 'outline' : 'default'}
                onClick={() => tier.name === 'Enterprise' ? setDemoOpen(true) : navigate('/register-lawyer')}
              >
                {tier.ctaText}
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-4">
        <h2 className="font-bold text-3xl text-center text-foreground mt-20 mb-12">Trusted by Leading Law Firms</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <Card key={i} className="p-6 bg-muted/50 rounded-xl">
              <p className="text-yellow-500 mb-3">⭐⭐⭐⭐⭐</p>
              <p className="text-sm text-foreground italic mb-4">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center text-purple-700 font-bold text-sm">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.title}, {t.city}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4">
        <h2 className="font-bold text-3xl text-center text-foreground mt-20 mb-12">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="space-y-2">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="bg-card border border-border rounded-lg px-4">
              <AccordionTrigger className="text-sm font-medium text-foreground">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Final CTA */}
      <section className="bg-purple-600 mt-20 py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-bold text-3xl md:text-4xl text-white mb-6">Ready to Empower Your Legal Team?</h2>
          <p className="text-xl text-purple-100 mb-10">Join 100+ law firms already using TheLexLaw</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="bg-white text-purple-600 hover:bg-purple-50 py-4 px-8 font-semibold" onClick={() => navigate('/register-lawyer')}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-purple-700 py-4 px-8 font-semibold" onClick={() => setDemoOpen(true)}>
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-primary-foreground text-sm">© 2025 TheLexLaw India</p>
          <div className="flex gap-6">
            {[
              { label: 'Home', to: '/' },
              { label: 'Pricing', to: '/pricing' },
              { label: 'Contact', to: '/contact' },
              { label: 'Privacy', to: '/privacy-policy' },
              { label: 'Terms', to: '/terms-of-service' },
            ].map((link) => (
              <Link key={link.to} to={link.to} className="text-primary-foreground/70 hover:text-primary-foreground text-sm transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </footer>

      {/* Demo Modal */}
      <Dialog open={demoOpen} onOpenChange={setDemoOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book a Demo</DialogTitle>
            <DialogDescription>We'll reach out within 24 hours to schedule your demo.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleDemoSubmit} className="space-y-4">
            <div>
              <Label htmlFor="demo-name">Name *</Label>
              <Input id="demo-name" required maxLength={200} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="demo-email">Email *</Label>
              <Input id="demo-email" type="email" required maxLength={254} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="demo-phone">Phone</Label>
              <Input id="demo-phone" type="tel" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="demo-company">Company Name</Label>
              <Input id="demo-company" maxLength={200} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="demo-team">Team Size</Label>
              <Input id="demo-team" maxLength={50} placeholder="e.g., 5-10" value={form.teamSize} onChange={(e) => setForm({ ...form, teamSize: e.target.value })} />
            </div>
            <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Request Demo'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default EnterprisePage;
