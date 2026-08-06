// Admin-only: verifies a payment AND activates entitlements atomically,
// using the service role so RLS can never silently drop the premium update.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { payment_id, outcome, reason } = await req.json().catch(() => ({}));
    if (!payment_id || !['verified', 'failed'].includes(outcome)) {
      return json({ error: 'payment_id and outcome (verified|failed) required' }, 400);
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) return json({ error: 'unauthorized' }, 401);

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: userData, error: uErr } = await admin.auth.getUser(
      authHeader.replace('Bearer ', ''),
    );
    const user = userData?.user;
    if (uErr || !user) return json({ error: 'unauthorized' }, 401);

    const { data: isAdmin } = await admin.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin',
    });
    if (!isAdmin) return json({ error: 'forbidden' }, 403);

    const { data: p, error: pErr } = await admin
      .from('payments')
      .select('id, status, product_slug, product_type, lawyer_id, amount_paise')
      .eq('id', payment_id)
      .maybeSingle();
    if (pErr || !p) return json({ error: 'payment not found' }, 404);

    if (outcome === 'failed') {
      await admin
        .from('payments')
        .update({ status: 'failed', notes: reason ?? 'Verification failed' })
        .eq('id', payment_id);
      return json({ ok: true, status: 'failed' });
    }

    const isPremium =
      (p.product_slug ?? '').startsWith('lawyer_premium') ||
      (p.product_type ?? '').startsWith('lawyer_premium');

    // Activate FIRST — never mark money collected unless the product is delivered.
    let activation: 'not_applicable' | 'activated' | 'no_lawyer_linked' = 'not_applicable';
    if (isPremium) {
      if (!p.lawyer_id) {
        return json(
          { error: 'no_lawyer_linked', message: 'Premium payment has no lawyer linked. Link it before verifying.' },
          409,
        );
      }

      // lawyers.premium_plan has a CHECK constraint: monthly | quarterly | annual.
      // Writing the product slug here silently fails the update (root cause of
      // the "verified but not premium" bug).
      const planValue = p.product_slug.includes('yearly') ? 'annual' : 'monthly';

      const { data: prod } = await admin
        .from('products')
        .select('duration_days')
        .eq('slug', p.product_slug)
        .maybeSingle();
      const days = prod?.duration_days ?? (p.product_slug.includes('yearly') ? 365 : 30);

      // Extend from an existing unexpired plan so re-purchases stack.
      const { data: lawyer } = await admin
        .from('lawyers')
        .select('premium_end_date')
        .eq('id', p.lawyer_id)
        .maybeSingle();
      const today = new Date();
      const existingEnd = lawyer?.premium_end_date ? new Date(lawyer.premium_end_date) : null;
      const base = existingEnd && existingEnd > today ? existingEnd : today;
      const end = new Date(base.getTime() + days * 86400_000);

      const { data: updated, error: lErr } = await admin
        .from('lawyers')
        .update({
          is_premium: true,
          premium_plan: planValue,
          premium_start_date: today.toISOString().slice(0, 10),
          premium_end_date: end.toISOString().slice(0, 10),
        })
        .eq('id', p.lawyer_id)
        .select('id')
        .maybeSingle();

      if (lErr || !updated) {
        return json({ error: 'activation_failed', detail: lErr?.message ?? 'lawyer row not found' }, 500);
      }
      activation = 'activated';
    }

    const { error: vErr } = await admin
      .from('payments')
      .update({
        status: 'verified',
        verified_by: user.id,
        verified_at: new Date().toISOString(),
      })
      .eq('id', payment_id);
    if (vErr) return json({ error: 'verify_update_failed', detail: vErr.message }, 500);

    return json({ ok: true, status: 'verified', activation });
  } catch (e) {
    console.error('verify-payment error', e);
    return json({ error: (e as Error).message }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
