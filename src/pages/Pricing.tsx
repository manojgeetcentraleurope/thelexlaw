import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageLayout } from '@/components/layout/PageLayout';

const Pricing = () => {
  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground text-center mb-4">
          Simple, Transparent <span className="text-secondary">Pricing</span>
        </h1>
        <p className="text-muted-foreground text-center text-lg mb-12 max-w-2xl mx-auto">
          Free tools for everyone. Premium features for professionals.
        </p>

        {/* For Individuals */}
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">For Individuals & Professionals</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="legal-card">
            <h3 className="font-serif text-xl font-bold text-foreground">Free</h3>
            <p className="text-3xl font-bold text-foreground mt-2">₹0</p>
            <ul className="mt-6 space-y-3">
              {['AI Legal Chat (limited)', 'Legal tools (2/day)', 'IPC/CrPC Explorer', 'Bare Acts Library', 'Find Lawyers'].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link to="/chat"><Button variant="outline" className="w-full mt-6">Get Started Free</Button></Link>
          </div>
          <div className="legal-card border-secondary">
            <h3 className="font-serif text-xl font-bold text-foreground">Pro</h3>
            <p className="text-3xl font-bold text-foreground mt-2">₹299<span className="text-base font-normal text-muted-foreground">/month</span></p>
            <ul className="mt-6 space-y-3">
              {['Unlimited AI Chat', 'Unlimited document generation', 'Priority AI responses', 'Chat history', 'Save favorite lawyers'].map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Button className="w-full mt-6 bg-secondary text-secondary-foreground hover:bg-secondary/90">Coming Soon</Button>
          </div>
        </div>

        {/* For Lawyers */}
        <h2 className="font-serif text-2xl font-bold text-foreground mb-6">For Lawyers & Law Firms</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Monthly', price: '₹999', period: '/month', features: ['AI Referrals', 'Priority Sort', 'Premium Badge', 'Analytics'], highlight: false },
            { name: 'Quarterly', price: '₹2,499', period: '/quarter', features: ['Save 17%', 'All Monthly benefits', 'Review call', 'Priority support'], highlight: true },
            { name: 'Annual', price: '₹8,999', period: '/year', features: ['Save 25%', 'All Quarterly benefits', 'Priority support', 'Profile video'], highlight: false },
          ].map((plan, i) => (
            <div key={i} className={`legal-card flex flex-col ${plan.highlight ? 'border-secondary ring-2 ring-secondary/20' : ''}`}>
              {plan.highlight && <span className="text-xs font-bold text-secondary mb-1">⭐ Best Value</span>}
              <h3 className="font-serif text-xl font-bold text-foreground">{plan.name}</h3>
              <p className="text-3xl font-bold text-foreground mt-2">{plan.price}<span className="text-base font-normal text-muted-foreground">{plan.period}</span></p>
              <ul className="mt-6 space-y-3 flex-1">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-2 text-sm text-foreground">
                    <CheckCircle className="w-4 h-4 text-secondary flex-shrink-0" /> {f}
                  </li>
                ))}
              </ul>
              <Link to="/for-lawyers"><Button className={`w-full mt-6 ${plan.highlight ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90' : ''}`}>Get Started</Button></Link>
            </div>
          ))}
        </div>
      </div>
    </PageLayout>
  );
};

export default Pricing;
