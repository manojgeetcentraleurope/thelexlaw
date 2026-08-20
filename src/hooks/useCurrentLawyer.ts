import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface CurrentLawyer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  is_premium: boolean;
  premium_plan: string | null;
  premium_start_date: string | null;
  premium_end_date: string | null;
}

/**
 * Resolves the currently signed-in user to their `lawyers` row
 * (matching by email, per project RLS convention) and keeps it
 * live via realtime subscription so premium flips reflect without
 * a manual refresh.
 */
export function useCurrentLawyer() {
  const { user, loading: authLoading } = useAuth();
  const [lawyer, setLawyer] = useState<CurrentLawyer | null>(null);
  const [loading, setLoading] = useState(true);

  const SELECT = 'id, name, email, phone, is_premium, premium_plan, premium_start_date, premium_end_date';

  const fetchLawyer = async (email: string) => {
    // Link this account to its registration / directory row (idempotent, server-side).
    try { await supabase.rpc('claim_lawyer_identity' as any); } catch { /* non-fatal */ }

    const uid = (await supabase.auth.getUser()).data.user?.id;

    // Primary: match by account id. Fallback: legacy email match.
    let data: any = null;
    let error: any = null;
    if (uid) {
      const res = await (supabase.from('lawyers') as any).select(SELECT).eq('user_id', uid).maybeSingle();
      data = res.data; error = res.error;
    }
    if (!data) {
      const res = await supabase.from('lawyers').select(SELECT).ilike('email', email).maybeSingle();
      data = res.data; error = res.error;
    }
    if (error) {
      console.error('useCurrentLawyer', error);
      setLawyer(null);
    } else {
      setLawyer((data as CurrentLawyer) ?? null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      setLawyer(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchLawyer(user.email);

    // Refetch on window focus so admin verify reflects quickly.
    const onFocus = () => user.email && fetchLawyer(user.email);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user?.email, authLoading]);

  // Realtime subscription on this lawyer's row.
  useEffect(() => {
    if (!lawyer?.id) return;
    const channel = supabase
      .channel(`lawyer-${lawyer.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'lawyers', filter: `id=eq.${lawyer.id}` },
        (payload) => setLawyer((prev) => ({ ...(prev as CurrentLawyer), ...(payload.new as CurrentLawyer) })),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [lawyer?.id]);

  const isPremiumActive = !!(
    lawyer?.is_premium &&
    (!lawyer.premium_end_date || new Date(lawyer.premium_end_date) >= new Date(new Date().toDateString()))
  );

  return { lawyer, loading: loading || authLoading, isPremiumActive, refetch: () => user?.email && fetchLawyer(user.email) };
}
