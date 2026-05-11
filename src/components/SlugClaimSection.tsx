import { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Check, X, Loader2, Globe } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cleanSlug, generateSlugSuggestions, SUBDOMAIN_ROOT } from '@/lib/slug';

interface Props {
  fullName: string;
  city: string;
  value: string;
  onChange: (slug: string) => void;
  onValidityChange?: (valid: boolean) => void;
}

export const SlugClaimSection = ({ fullName, city, value, onChange, onValidityChange }: Props) => {
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [reason, setReason] = useState<string | null>(null);
  const debounceRef = useRef<number | null>(null);
  const seededRef = useRef(false);

  const suggestions = useMemo(
    () => generateSlugSuggestions(fullName, city),
    [fullName, city],
  );

  // Auto-seed slug from name once when name+city populated
  useEffect(() => {
    if (!seededRef.current && !value && suggestions[0]) {
      seededRef.current = true;
      onChange(suggestions[0]);
    }
  }, [suggestions, value, onChange]);

  useEffect(() => {
    onValidityChange?.(status === 'available');
  }, [status, onValidityChange]);

  useEffect(() => {
    if (!value) { setStatus('idle'); setReason(null); return; }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    setStatus('checking');
    debounceRef.current = window.setTimeout(async () => {
      try {
        const { data, error } = await supabase.functions.invoke('check-slug-availability', {
          body: { slug: value },
        });
        if (error) throw error;
        if (data?.available) { setStatus('available'); setReason(null); }
        else { setStatus(data?.reason?.includes('format') || data?.reason?.includes('reserved') ? 'invalid' : 'taken'); setReason(data?.reason || 'Unavailable'); }
      } catch {
        setStatus('idle');
      }
    }, 500);
    return () => { if (debounceRef.current) window.clearTimeout(debounceRef.current); };
  }, [value]);

  return (
    <div className="rounded-lg border-2 border-secondary/30 bg-secondary/5 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <Globe className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
        <div>
          <h3 className="font-serif text-lg font-bold text-foreground">Claim Your Free Web Presence</h3>
          <p className="text-sm text-muted-foreground">Get a professional URL to share on your visiting card and WhatsApp.</p>
        </div>
      </div>

      <div>
        <Label>Your URL</Label>
        <div className="mt-1 flex items-stretch rounded-md border border-input overflow-hidden bg-background focus-within:ring-2 focus-within:ring-ring">
          <Input
            value={value}
            onChange={e => onChange(cleanSlug(e.target.value))}
            placeholder="adv-your-name"
            className="border-0 focus-visible:ring-0 rounded-none flex-1"
            maxLength={40}
          />
          <span className="px-3 flex items-center text-sm bg-muted text-muted-foreground border-l border-input">.{SUBDOMAIN_ROOT}</span>
        </div>
        <div className="mt-2 min-h-[20px] text-sm flex items-center gap-1.5">
          {status === 'checking' && <><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /><span className="text-muted-foreground">Checking…</span></>}
          {status === 'available' && <><Check className="w-4 h-4 text-green-600" /><span className="text-green-700 font-medium">Available!</span></>}
          {(status === 'taken' || status === 'invalid') && <><X className="w-4 h-4 text-destructive" /><span className="text-destructive">{reason}</span></>}
        </div>
      </div>

      {suggestions.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-2">Suggestions:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => onChange(s)}
                className="px-3 py-1 text-sm rounded-full border border-secondary/50 bg-background hover:bg-secondary/10 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {value && status === 'available' && (
        <Badge variant="outline" className="border-green-500/50 text-green-700">
          Preview: {value}.{SUBDOMAIN_ROOT}
        </Badge>
      )}
      <p className="text-xs text-muted-foreground">
        After admin approval, your free profile will be live at <strong>{value || 'your-slug'}.{SUBDOMAIN_ROOT}</strong>.
      </p>
    </div>
  );
};
