import { supabase } from '@/integrations/supabase/client';
import type { Persona } from '@/config/personas';

/**
 * Lightweight KPI logger that piggy-backs on the existing chat_analytics table.
 * We intentionally reuse `event_type` so we don't need a schema change.
 *
 * Tracked events (Phase 3):
 *  - chat_activation:   first message sent in a session, per persona
 *  - lawyer_card_shown: a lawyer recommendation card appeared
 *  - lawyer_card_click: any CTA clicked on a lawyer card (whatsapp/profile)
 *  - mentorship_click:  student clicked a mentor CTA
 *  - firm_demo_click:   firm persona clicked the "book demo" CTA
 *  - persona_switched:  user changed persona inside chat
 *  - chat_exported:     user exported a chat to PDF
 */
export type KpiEvent =
  | 'chat_activation'
  | 'lawyer_card_shown'
  | 'lawyer_card_click'
  | 'mentorship_click'
  | 'firm_demo_click'
  | 'persona_switched'
  | 'chat_exported'
  | 'whatsapp_cta_shown'
  | 'whatsapp_cta_click'
  | 'whatsapp_cta_dismissed'
  | 'lawyer_lead_submitted';

interface KpiContext {
  persona?: Persona;
  from?: string;
  to?: string;
  legalArea?: string | null;
  location?: string | null;
  lawyerId?: string | null;
  mode?: string | null;
}

const SESSION_FLAG_PREFIX = 'lexlaw_kpi_';

export async function logKpiEvent(event: KpiEvent, ctx: KpiContext = {}): Promise<void> {
  try {
    await supabase.from('chat_analytics').insert({
      event_type: event,
      lawyer_id: ctx.lawyerId ?? null,
      detected_area: ctx.legalArea ?? ctx.persona ?? null,
      detected_location: ctx.location ?? ctx.mode ?? null,
      user_query: ctx.from && ctx.to ? `${ctx.from}->${ctx.to}` : null,
      is_urgent: false,
    });
  } catch (err) {
    // KPIs must never break UX
    console.warn('[KPI] failed', event, err);
  }
}

/**
 * Fire `chat_activation` only once per persona per browser session.
 * Prevents inflating the metric when the user resends quickly.
 */
export function logActivationOnce(persona: Persona): void {
  const key = `${SESSION_FLAG_PREFIX}activation_${persona}`;
  if (typeof window === 'undefined') return;
  if (window.sessionStorage.getItem(key)) return;
  window.sessionStorage.setItem(key, '1');
  logKpiEvent('chat_activation', { persona });
}
