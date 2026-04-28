import { PERSONA_CONFIG, type Persona } from '@/config/personas';
import { logKpiEvent } from '@/lib/kpi';
import { cn } from '@/lib/utils';

interface PersonaPillBarProps {
  current: Persona;
  onChange: (next: Persona) => void;
  className?: string;
}

/**
 * Horizontally scrollable 4-persona selector for the welcome screen.
 * Makes all user types instantly discoverable on mobile first load.
 */
export const PersonaPillBar = ({ current, onChange, className }: PersonaPillBarProps) => {
  const personas = Object.keys(PERSONA_CONFIG) as Persona[];

  const handleSelect = (p: Persona) => {
    if (p === current) return;
    logKpiEvent('persona_switched', { from: current, to: p, source: 'pill_bar' });
    onChange(p);
  };

  return (
    <div className={cn('w-full', className)}>
      <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 text-center">
        I am a…
      </p>
      <div
        role="tablist"
        className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 snap-x snap-mandatory"
      >
        {personas.map((p) => {
          const cfg = PERSONA_CONFIG[p];
          const Icon = cfg.brandIcon;
          const active = p === current;
          return (
            <button
              key={p}
              role="tab"
              aria-selected={active}
              onClick={() => handleSelect(p)}
              className={cn(
                'snap-start shrink-0 flex items-center gap-2 min-h-[44px] px-4 rounded-full border transition-all text-sm font-medium',
                active
                  ? 'bg-primary text-primary-foreground border-primary shadow-elevated'
                  : 'bg-card border-border text-foreground hover:border-secondary/50'
              )}
            >
              <Icon className={cn('w-4 h-4', active ? 'text-primary-foreground' : 'text-secondary')} />
              <span className="capitalize">{p}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
