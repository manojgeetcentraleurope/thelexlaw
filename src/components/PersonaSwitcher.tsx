import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
  /** When true, switching persona will close an in-progress conversation. */
  hasActiveChat?: boolean;
}

export const PersonaSwitcher = ({ current, onChange, hasActiveChat }: PersonaSwitcherProps) => {
  const config = PERSONA_CONFIG[current];
  const Icon = config.brandIcon;
  const [pending, setPending] = useState<Persona | null>(null);

  const commit = (next: Persona) => {
    logKpiEvent('persona_switched', { from: current, to: next });
    onChange(next);
  };

  const handleSelect = (next: Persona) => {
    if (next === current) return;
    if (hasActiveChat) {
      setPending(next);
      return;
    }
    commit(next);
  };

  const pendingLabel = pending ? PERSONA_CONFIG[pending].brandTitle : '';

  return (
    <>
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

    <AlertDialog open={!!pending} onOpenChange={(o) => { if (!o) setPending(null); }}>
      <AlertDialogContent className="max-w-[92vw] sm:max-w-md rounded-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base">Switch to {pendingLabel}?</AlertDialogTitle>
          <AlertDialogDescription>
            Your current chat will be closed. It stays saved in Recent Chats.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-2">
          <AlertDialogCancel className="mt-0">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (pending) commit(pending);
              setPending(null);
            }}
          >
            Switch
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
};
