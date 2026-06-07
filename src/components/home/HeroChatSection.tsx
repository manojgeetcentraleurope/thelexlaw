import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Scale, Send, Sparkles, Zap, Users, BookOpen, Shield, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LanguageSelector } from '@/components/LanguageSelector';
import { LANGUAGES, getLanguage, type LanguageCode } from '@/config/languages';

const examplePrompts = [
  'My landlord is asking me to vacate without notice — what are my rights?',
  'A cheque I received bounced. How do I recover my money?',
  'Police have filed an FIR against me. What should I do first?',
  "My employer hasn't paid my salary for 3 months. What can I do?",
];

const LANG_KEY = 'lexlaw_lang_client';
const VALID = new Set(LANGUAGES.map((l) => l.code));

export const HeroChatSection = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [langOpen, setLangOpen] = useState(false);

  // Hydrate stored choice (for the 'client' persona used by the hero)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(LANG_KEY);
    if (stored && VALID.has(stored as LanguageCode)) {
      setLanguageState(stored as LanguageCode);
    }
  }, []);

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code);
    try {
      window.localStorage.setItem(LANG_KEY, code);
    } catch {
      /* ignore */
    }
  };

  const goToChat = (q: string) => {
    const text = q.trim();
    if (!text) return;
    navigate(`/chat?as=client&lang=${language}&q=${encodeURIComponent(text)}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goToChat(query);
  };

  const lang = getLanguage(language);

  return (
    <section className="relative overflow-hidden gradient-hero py-12 sm:py-16 md:py-24">
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
        <Scale className="w-[500px] h-[500px] text-primary-foreground" />
      </div>

      <div className="max-w-4xl mx-auto px-4 relative z-10">
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/20 border border-secondary/30 text-secondary text-xs font-medium mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            India's First AI Legal Assistant
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight tracking-tight mb-3 sm:mb-4">
            Ask any legal question.{' '}
            <span className="text-secondary">Get answers now.</span>
          </h1>
          <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto leading-relaxed">
            Plain English or Hindi. Free, private, no signup. IPC/CrPC citations + verified advocates.
          </p>

          {/* Language selector — visible at entry */}
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setLangOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 border border-primary-foreground/20 text-primary-foreground/90 hover:text-primary-foreground text-xs sm:text-sm transition-colors"
              aria-label="Choose your language"
            >
              <Globe className="w-3.5 h-3.5 text-secondary" />
              <span className="font-medium">Reply in:</span>
              <span className="font-semibold">{lang.native}</span>
              <span className="text-primary-foreground/60">({lang.label})</span>
              <span className="text-secondary underline-offset-2 hover:underline">Change</span>
            </button>
          </div>
        </div>

        {/* Chat input — primary CTA */}
        <form
          onSubmit={handleSubmit}
          className="relative bg-card rounded-2xl shadow-elevated border border-border/50 p-2 sm:p-3 max-w-3xl mx-auto"
        >
          <div className="flex items-end gap-2">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  goToChat(query);
                }
              }}
              placeholder={`Describe your legal issue… answers in ${lang.native}`}
              rows={2}
              className="flex-1 resize-none bg-transparent outline-none text-foreground placeholder:text-muted-foreground text-sm sm:text-base px-3 py-2 min-h-[56px] max-h-40"
              aria-label="Ask a legal question"
            />
            <Button
              type="submit"
              size="lg"
              disabled={!query.trim()}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-gold shrink-0 h-12 px-4 sm:px-6"
            >
              <Send className="w-4 h-4 sm:mr-1.5" />
              <span className="hidden sm:inline">Ask</span>
            </Button>
          </div>
        </form>

        {/* Example chips */}
        <div className="mt-4 sm:mt-5 max-w-3xl mx-auto">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-primary-foreground/60 mb-2 text-center sm:text-left px-1">
            Try an example
          </p>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
            {examplePrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => goToChat(p)}
                className="text-xs sm:text-sm text-left px-3 py-2 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 text-primary-foreground/90 hover:text-primary-foreground border border-primary-foreground/20 transition-colors max-w-full"
              >
                {p.length > 60 ? p.slice(0, 57) + '…' : p}
              </button>
            ))}
          </div>
        </div>

        {/* Trust bar */}
        <div className="mt-8 sm:mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-primary-foreground/70">
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-secondary" /> 500+ Queries Answered
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-secondary" /> Lawyers in 10+ Cities
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-secondary" /> 100+ Indian Laws
          </span>
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-secondary" /> Trusted by Advocates
          </span>
        </div>
      </div>

      <LanguageSelector
        open={langOpen}
        onSelect={(code) => {
          setLanguage(code);
          setLangOpen(false);
        }}
        onOpenChange={setLangOpen}
        persona="client"
        current={language}
      />
    </section>
  );
};
