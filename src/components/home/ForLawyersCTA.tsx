import { Link } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const benefits = [
  'Priority in AI Referrals',
  'Featured in Search',
  'Premium Badge',
  'Analytics Dashboard',
];

export const ForLawyersCTA = () => {
  return (
    <section className="py-16 md:py-20 gradient-gold">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-secondary-foreground mb-4">
          Are You a Practicing Advocate?
        </h2>
        <p className="text-lg text-secondary-foreground/80 max-w-2xl mx-auto mb-8">
          Get featured in AI-powered referrals. When users ask legal questions, your profile appears first. Starting at ₹999/month.
        </p>

        <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 mb-10">
          {benefits.map((benefit, index) => (
            <span key={index} className="flex items-center gap-2 text-sm font-medium text-secondary-foreground">
              <CheckCircle className="w-4 h-4" />
              {benefit}
            </span>
          ))}
        </div>

        <Link to="/for-lawyers">
          <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 text-base px-8 py-6">
            Get Premium Listing →
          </Button>
        </Link>
      </div>
    </section>
  );
};
