import { supabase } from '@/integrations/supabase/client';

export type SubdomainEventType = 'profile_view' | 'whatsapp_click' | 'phone_click';

const SESSION_KEY = (slug: string) => `lex_sd_view_${slug}`;

export async function trackSubdomainEvent(
  slug: string,
  lawyer_profile_id: string | null,
  event_type: SubdomainEventType,
) {
  try {
    // dedupe profile_view once per browser session per slug
    if (event_type === 'profile_view' && typeof window !== 'undefined') {
      if (window.sessionStorage.getItem(SESSION_KEY(slug))) return;
      window.sessionStorage.setItem(SESSION_KEY(slug), '1');
    }
    await supabase.from('subdomain_events').insert({ slug, lawyer_profile_id, event_type });
  } catch {
    /* never break UX */
  }
}
