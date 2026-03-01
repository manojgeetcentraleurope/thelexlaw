import { Link } from 'react-router-dom';
import { Scale, Zap, Users, BookOpen, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden gradient-hero py-20 md:py-28">
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
        <Scale className="w-[500px] h-[500px] text-primary-foreground" />
      </div>

      <div className="max-w-7xl mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight tracking-tight mb-6">
            India's First AI Legal Assistant That Finds You the{' '}
            <span className="text-secondary">Right Lawyer</span>
          </h1>
          <p className="text-lg md:text-xl text-primary-foreground/80 max-w-3xl mx-auto mb-10 leading-relaxed">
            Ask any legal question in plain English or Hindi. Get instant answers with IPC/CrPC citations + connect with verified advocates.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link to="/chat">
              <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 text-base px-8 py-6 shadow-gold">
                Ask a Legal Question →
              </Button>
            </Link>
            <Link to="/lawyers">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-base px-8 py-6">
                Find a Lawyer
              </Button>
            </Link>
          </div>

          {/* Trust Bar */}
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-primary-foreground/70">
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-secondary" /> 500+ Legal Queries Answered
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-secondary" /> Lawyers Across 10+ Cities
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-secondary" /> 100+ Indian Laws Covered
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-secondary" /> Trusted by Advocates & Students
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
