import { useState } from 'react';
import { ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GuidedIntakeProps {
  onComplete: (prompt: string) => void;
}

const ISSUES = [
  { id: 'property', label: 'Property / Rent', emoji: '🏠' },
  { id: 'family', label: 'Family / Divorce', emoji: '👨‍👩‍👧' },
  { id: 'cheque', label: 'Cheque Bounce', emoji: '🧾' },
  { id: 'consumer', label: 'Consumer Complaint', emoji: '🛒' },
  { id: 'employment', label: 'Job / Workplace', emoji: '💼' },
  { id: 'criminal', label: 'Police / FIR', emoji: '🚔' },
  { id: 'cyber', label: 'Cyber / Online Fraud', emoji: '💻' },
  { id: 'other', label: 'Something else', emoji: '⚖️' },
];

const CITIES = [
  'Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai',
  'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
  'Chandigarh', 'Other',
];

const URGENCY = [
  { id: 'today', label: 'Today / Urgent', desc: 'Hearing or deadline within 48h', emoji: '🔴' },
  { id: 'week', label: 'This week', desc: 'Need to act in next 7 days', emoji: '🟡' },
  { id: 'planning', label: 'Just planning', desc: 'Understanding my options', emoji: '🟢' },
];

export const GuidedIntake = ({ onComplete }: GuidedIntakeProps) => {
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState<typeof ISSUES[number] | null>(null);
  const [city, setCity] = useState<string | null>(null);

  const finish = (urgencyId: string) => {
    const u = URGENCY.find((x) => x.id === urgencyId)!;
    const prompt = `I need help with a ${issue?.label.toLowerCase()} matter in ${city}. Urgency: ${u.label.toLowerCase()}. Please explain my rights, the legal options available under Indian law, and what concrete steps I should take next.`;
    onComplete(prompt);
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-secondary" />
        <p className="text-[11px] uppercase tracking-wider font-semibold text-secondary">
          Guided Help · Step {step + 1} of 3
        </p>
      </div>

      {step === 0 && (
        <>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground mb-3">
            What's your legal issue?
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {ISSUES.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  setIssue(opt);
                  setStep(1);
                }}
                className="flex items-center gap-2 rounded-xl border border-border bg-background hover:border-secondary hover:bg-accent/30 active:scale-[0.98] transition-all px-3 py-3 text-left min-h-[52px]"
              >
                <span className="text-xl">{opt.emoji}</span>
                <span className="text-sm font-medium text-foreground leading-tight">{opt.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground">
              Which city?
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setStep(0)} className="h-7 px-2 text-xs">
              <ChevronLeft className="w-3 h-3 mr-1" /> Back
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {CITIES.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setCity(c);
                  setStep(2);
                }}
                className="rounded-lg border border-border bg-background hover:border-secondary hover:bg-accent/30 active:scale-[0.98] transition-all px-2 py-2.5 text-sm font-medium text-foreground min-h-[44px]"
              >
                {c}
              </button>
            ))}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-lg sm:text-xl font-bold text-foreground">
              How urgent is it?
            </h3>
            <Button variant="ghost" size="sm" onClick={() => setStep(1)} className="h-7 px-2 text-xs">
              <ChevronLeft className="w-3 h-3 mr-1" /> Back
            </Button>
          </div>
          <div className="space-y-2">
            {URGENCY.map((u) => (
              <button
                key={u.id}
                onClick={() => finish(u.id)}
                className="w-full flex items-center gap-3 rounded-xl border border-border bg-background hover:border-secondary hover:bg-accent/30 active:scale-[0.98] transition-all px-3 py-3 text-left"
              >
                <span className="text-2xl">{u.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{u.label}</p>
                  <p className="text-xs text-muted-foreground">{u.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
