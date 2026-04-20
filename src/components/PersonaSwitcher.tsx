import { ChevronDown, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PERSONA_CONFIG, type Persona } from '@/config/personas';
import { logKpiEvent } from '@/lib/kpi';

interface PersonaSwitcherProps {
  current: Persona;
  onChange: (next: Persona) => void;
}

export const PersonaSwitcher = ({ current, onChange }: PersonaSwitcherProps) => {
  const config = PERSONA_CONFIG[current];
  const Icon = config.brandIcon;

  const handleSelect = (next: Persona) => {
    if (next === current) return;
    logKpiEvent('persona_switched', { from: current, to: next });
    onChange(next);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-11 md:h-7 gap-1.5 px-2 -ml-1 text-xs font-medium hover:bg-muted">
          <Icon className="w-3.5 h-3.5 text-primary" />
          <span className="capitalize">{current}</span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Switch role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(Object.keys(PERSONA_CONFIG) as Persona[]).map((p) => {
          const c = PERSONA_CONFIG[p];
          const PIcon = c.brandIcon;
          return (
            <DropdownMenuItem
              key={p}
              onClick={() => handleSelect(p)}
              className="gap-2 cursor-pointer"
            >
              <PIcon className="w-4 h-4 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium capitalize">{p}</div>
                <div className="text-[10px] text-muted-foreground truncate">{c.brandSubtitle}</div>
              </div>
              {p === current && <Check className="w-3.5 h-3.5 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
