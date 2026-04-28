import { useCallback, useEffect, useState } from 'react';
import type { Persona } from '@/config/personas';
import { LANGUAGES, type LanguageCode } from '@/config/languages';

const KEY = (persona: Persona) => `lexlaw_lang_${persona}`;
const VALID = new Set(LANGUAGES.map((l) => l.code));

const isValid = (v: string | null): v is LanguageCode => !!v && VALID.has(v as LanguageCode);

/**
 * Per-persona language preference. First-time visitors for a persona
 * have no stored value, which signals the LanguageSelector to open.
 */
export const useLanguage = (persona: Persona) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return 'en';
    const stored = window.localStorage.getItem(KEY(persona));
    return isValid(stored) ? stored : 'en';
  });
  const [hasChosen, setHasChosen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return isValid(window.localStorage.getItem(KEY(persona)));
  });

  // When persona changes, re-hydrate from storage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = window.localStorage.getItem(KEY(persona));
    if (isValid(stored)) {
      setLanguageState(stored);
      setHasChosen(true);
    } else {
      setLanguageState('en');
      setHasChosen(false);
    }
  }, [persona]);

  const setLanguage = useCallback(
    (code: LanguageCode) => {
      setLanguageState(code);
      setHasChosen(true);
      try {
        window.localStorage.setItem(KEY(persona), code);
      } catch {
        /* ignore quota errors */
      }
    },
    [persona],
  );

  return { language, setLanguage, hasChosen };
};
