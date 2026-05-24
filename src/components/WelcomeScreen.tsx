import { Building2 } from 'lucide-react';
import { getPersonaConfig, type Persona } from '@/config/personas';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { GuidedIntake } from './GuidedIntake';

interface WelcomeScreenProps {
  onExampleClick: (question: string) => void;
  persona?: Persona;
}

export const WelcomeScreen = ({ onExampleClick, persona = 'client' }: WelcomeScreenProps) => {
  const config = getPersonaConfig(persona);
  const BrandIcon = config.brandIcon;

  return (
    <div className="flex flex-col items-center px-4 pt-4 pb-2 sm:px-6 sm:pt-8 animate-fade-in">
      {/* Compact hero */}
      <div className="text-center mb-5 sm:mb-8">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-3 sm:mb-5 shadow-elevated">
          <BrandIcon className="w-6 h-6 sm:w-8 sm:h-8 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-xl sm:text-3xl font-bold text-foreground mb-1.5 sm:mb-2 px-2 leading-tight">
          {config.welcomeTitle}
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-xs sm:text-base px-2 leading-snug">
          {config.welcomeSubtitle}
        </p>
      </div>

      {/* Firm-only demo banner */}
      {config.showDemoBanner && (
        <div className="w-full max-w-2xl mb-4 rounded-xl border border-secondary/30 bg-secondary/5 p-3 flex items-start gap-3">
          <Building2 className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">Team assistant preview</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Multi-user workspace & compliance calendar with Enterprise.
            </p>
          </div>
          <Link to="/enterprise">
            <Button size="sm" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground h-8 text-xs">
              Demo
            </Button>
          </Link>
        </div>
      )}

      {/* Guided intake (clients only) */}
      {persona === 'client' && (
        <div className="w-full mb-5">
          <GuidedIntake onComplete={onExampleClick} />
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">or type freely</span>
            <div className="flex-1 h-px bg-border" />
          </div>
        </div>
      )}

      {/* Suggestions label */}
      <div className="w-full max-w-2xl">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-2 px-1">
          Suggestions
        </p>

        {/* Example cards — scroll naturally with the page */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {config.examples.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => onExampleClick(item.question)}
                className="group text-left rounded-xl border border-border bg-card hover:border-secondary/50 hover:bg-accent/30 transition-all duration-200 px-3 py-2.5 active:scale-[0.99]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/20 transition-colors">
                    <Icon className="w-4 h-4 text-secondary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-semibold text-secondary uppercase tracking-wide">
                      {item.category}
                    </span>
                    <p className="text-[13px] text-foreground leading-snug line-clamp-2">
                      {item.question}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
