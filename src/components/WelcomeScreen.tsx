import { Scale, Building2 } from 'lucide-react';
import { getPersonaConfig, type Persona } from '@/config/personas';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface WelcomeScreenProps {
  onExampleClick: (question: string) => void;
  persona?: Persona;
}

export const WelcomeScreen = ({ onExampleClick, persona = 'client' }: WelcomeScreenProps) => {
  const config = getPersonaConfig(persona);
  const BrandIcon = config.brandIcon;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">
      {/* Logo and Title */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-6 shadow-elevated">
          <BrandIcon className="w-10 h-10 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-4xl font-bold text-foreground mb-3">
          {config.welcomeTitle}
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-lg">
          {config.welcomeSubtitle}
        </p>
      </div>

      {/* Firm-only demo banner */}
      {config.showDemoBanner && (
        <div className="w-full max-w-2xl mb-8 rounded-xl border border-secondary/30 bg-secondary/5 p-4 flex items-start gap-3">
          <Building2 className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">You are previewing the team assistant</p>
            <p className="text-xs text-muted-foreground mt-1">
              Multi-user workspace, compliance calendar, and bulk research are available with Enterprise.
            </p>
          </div>
          <Link to="/enterprise">
            <Button size="sm" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              Book a demo
            </Button>
          </Link>
        </div>
      )}

      {/* Example Questions */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-2 mb-4">
          <Scale className="w-4 h-4 text-secondary" />
          <span className="text-sm font-medium text-muted-foreground">Try these examples</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {config.examples.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => onExampleClick(item.question)}
                className="group legal-card text-left hover:border-secondary/50 transition-all duration-200 hover:shadow-elevated"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/10 transition-colors">
                    <Icon className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <span className="text-xs font-medium text-secondary uppercase tracking-wide">
                      {item.category}
                    </span>
                    <p className="text-sm text-foreground mt-1 leading-relaxed">
                      {item.question}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-10 max-w-lg text-center">
        <p className="text-xs text-muted-foreground leading-relaxed">
          {config.disclaimer}
        </p>
      </div>
    </div>
  );
};
