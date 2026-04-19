import { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

interface MobilePromptDrawerProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
  disabled?: boolean;
}

export const MobilePromptDrawer = ({ prompts, onSelect, disabled }: MobilePromptDrawerProps) => {
  const [open, setOpen] = useState(false);

  if (prompts.length === 0) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="md:hidden gap-1.5 text-xs h-8"
          disabled={disabled}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          Examples
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[70vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-base">Quick prompts</SheetTitle>
        </SheetHeader>
        <div className="mt-4 space-y-2 pb-4">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => {
                onSelect(p);
                setOpen(false);
              }}
              className="w-full text-left text-sm px-4 py-3 rounded-lg bg-muted/40 hover:bg-muted transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
};
