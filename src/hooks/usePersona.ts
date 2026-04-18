import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Persona } from '@/config/personas';

const STORAGE_KEY = 'lexlaw_persona';
const VALID: Persona[] = ['client', 'lawyer', 'student', 'firm'];

const isValid = (v: string | null | undefined): v is Persona =>
  !!v && (VALID as string[]).includes(v);

const readInitial = (urlValue: string | null): Persona => {
  if (isValid(urlValue)) return urlValue;
  if (typeof window !== 'undefined') {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isValid(stored)) return stored;
  }
  return 'client';
};

/**
 * Persona is the source of truth for which UI/system-prompt the chat should use.
 * Resolution order: ?as= URL param → localStorage → 'client' (largest persona).
 */
export const usePersona = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlValue = searchParams.get('as');
  const [persona, setPersonaState] = useState<Persona>(() => readInitial(urlValue));

  // Sync from URL changes
  useEffect(() => {
    if (isValid(urlValue) && urlValue !== persona) {
      setPersonaState(urlValue);
      window.localStorage.setItem(STORAGE_KEY, urlValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlValue]);

  // Persist on initial load if URL has a valid persona
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, persona);
    }
  }, [persona]);

  const setPersona = useCallback(
    (next: Persona) => {
      setPersonaState(next);
      window.localStorage.setItem(STORAGE_KEY, next);
      const params = new URLSearchParams(searchParams);
      params.set('as', next);
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  return { persona, setPersona };
};
