import { Scale, Building2 } from 'lucide-react';
import { getPersonaConfig, type Persona } from '@/config/personas';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PersonaPillBar } from './PersonaPillBar';
import { usePersona } from '@/hooks/usePersona';

interface WelcomeScreenProps {
  onExampleClick: (question: string) => void;
  persona?: Persona;
}

export const WelcomeScreen = ({ onExampleClick, persona = 'client' }: WelcomeScreenProps) => {
  const config = getPersonaConfig(persona);
  const BrandIcon = config.brandIcon;
  const { setPersona } = usePersona();

  return (
    <div className="flex-1 flex flex-col items-center p-4 sm:p-6 animate-fade-in">
      {/* Persona selector — first thing users see, makes all 4 user types discoverable */}
      <div className="w-full max-w-2xl pt-2 pb-4 sm:hidden">
        <PersonaPillBar current={persona} onChange={setPersona} />
      </div>

      {/* Compact hero — fits above the fold on 393×581 */}
      <div className="text-center mb-6 sm:mb-10">
        <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl gradient-hero flex items-center justify-center mx-auto mb-3 sm:mb-6 shadow-elevated">
          <BrandIcon className="w-7 h-7 sm:w-10 sm:h-10 text-primary-foreground" />
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-foreground mb-2 sm:mb-3 px-2 leading-tight">
          {config.welcomeTitle}
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-lg px-2">
          {config.welcomeSubtitle}
        </p>
      </div>

      {/* Firm-only demo banner */}
      {config.showDemoBanner && (
        <div className="w-full max-w-2xl mb-6 rounded-xl border border-secondary/30 bg-secondary/5 p-4 flex items-start gap-3">
          <Building2 className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">You are previewing the team assistant</p>
            <p className="text-xs text-muted-foreground mt-1">
              Multi-user workspace, compliance calendar, and bulk research available with Enterprise.
            </p>
          </div>
          <Link to="/enterprise">
            <Button size="sm" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
              Demo
            </Button>
          </Link>
        </div>
      )}

      {/* Example Questions */}
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-2 mb-3">
          <Scale className="w-4 h-4 text-secondary" />
          <span className="text-sm font-medium text-muted-foreground">Try these examples</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {config.examples.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => onExampleClick(item.question)}
                className="group legal-card text-left hover:border-secondary/50 transition-all duration-200 hover:shadow-elevated min-h-[72px]"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/20 transition-colors">
                    <Icon className="w-5 h-5 text-secondary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-[11px] font-semibold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">
                      {item.category}
                    </span>
                    <p className="text-sm text-foreground mt-1.5 leading-snug line-clamp-2">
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
      <div className="mt-6 sm:mt-10 max-w-lg text-center px-2">
        <p className="text-xs text-muted-foreground leading-relaxed">
          {config.disclaimer}
        </p>
      </div>
    </div>
  );
};
