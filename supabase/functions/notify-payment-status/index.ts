// Emails the payer when an admin verifies or rejects their UPI payment.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const RESEND_GATEWAY = 'https://connector-gateway.lovable.dev/resend';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { payment_id, outcome, reason } = await req.json().catch(() => ({}));
    if (!payment_id || !['verified', 'failed'].includes(outcome)) {
      return json({ error: 'payment_id and outcome (verified|failed) required' }, 400);
    }

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: p, error } = await admin
      .from('payments')
      .select('id, product_slug, product_type, amount_paise, upi_utr, payer_name, payer_email, lawyer_id')
      .eq('id', payment_id)
      .maybeSingle();
    if (error || !p) return json({ error: 'payment not found' }, 404);

    let recipient = p.payer_email;
    let recipientName = p.payer_name;
    if (!recipient && p.lawyer_id) {
      const { data: l } = await admin.from('lawyers').select('email, name').eq('id', p.lawyer_id).maybeSingle();
      recipient = l?.email ?? null;
      recipientName = recipientName ?? l?.name ?? null;
    }
    if (!recipient) return json({ ok: true, email: 'skipped_no_recipient' });

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!LOVABLE_API_KEY || !RESEND_API_KEY) return json({ ok: true, email: 'skipped_no_keys' });

    const isPremium = p.product_type?.startsWith('lawyer_premium');
    const amountRupees = (p.amount_paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 });

    const { subject, html, from } = outcome === 'verified'
      ? {
          from: 'TheLexLaw <onboarding@resend.dev>',
          subject: isPremium
            ? '🎉 Payment confirmed — you\'re now Premium'
            : '🎉 Payment confirmed',
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a">
              <h2 style="color:#1E40AF;margin:0 0 12px">Payment confirmed 🎉</h2>
              <p>Hi ${escapeHtml(recipientName ?? 'there')},</p>
              <p>We've verified your UPI payment of <strong>₹${amountRupees}</strong>${p.upi_utr ? ` (UTR <code>${escapeHtml(p.upi_utr)}</code>)` : ''}.</p>
              ${isPremium
                ? `<p><strong>Your Premium plan is now active.</strong> Your listing is prioritised in AI referrals, your premium badge is live, and your leads dashboard is unlocked.</p>
                   <p><a href="https://thelexlaw.com/lawyer-dashboard" style="background:#1E40AF;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Open dashboard</a></p>`
                : `<p>Thanks for your purchase. You should see access reflected in your account shortly.</p>`}
              <p style="font-size:12px;color:#64748b;margin-top:24px">Ref: ${p.id}</p>
            </div>`,
        }
      : {
          from: 'TheLexLaw Support <onboarding@resend.dev>',
          subject: 'We couldn\'t verify your payment',
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a">
              <h2 style="color:#B91C1C;margin:0 0 12px">Payment verification failed</h2>
              <p>Hi ${escapeHtml(recipientName ?? 'there')},</p>
              <p>We couldn't verify your UPI payment of <strong>₹${amountRupees}</strong>${p.upi_utr ? ` (UTR <code>${escapeHtml(p.upi_utr)}</code>)` : ''}.</p>
              ${reason ? `<p style="background:#fef2f2;padding:12px;border-radius:8px"><strong>Reason:</strong> ${escapeHtml(reason)}</p>` : ''}
              <p>Please double-check the reference number and try again, or reach out to us and we'll help sort it out.</p>
              <p>
                <a href="https://thelexlaw.com/pricing" style="background:#1E40AF;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;margin-right:8px">Retry payment</a>
                <a href="mailto:support@thelexlaw.com" style="background:#e2e8f0;color:#0f172a;padding:10px 16px;border-radius:6px;text-decoration:none">Contact support</a>
              </p>
              <p style="font-size:12px;color:#64748b;margin-top:24px">Ref: ${p.id}</p>
            </div>`,
        };

    const res = await fetch(`${RESEND_GATEWAY}/emails`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'X-Connection-Api-Key': RESEND_API_KEY,
      },
      body: JSON.stringify({ from, to: [recipient], subject, html }),
    });
    if (!res.ok) {
      const txt = await res.text();
      console.error('resend failed', res.status, txt);
      return json({ ok: false, email: 'failed', detail: txt }, 200);
    }
    return json({ ok: true, email: 'sent' });
  } catch (e) {
    console.error('notify-payment-status error', e);
    return json({ error: (e as Error).message }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function escapeHtml(s: string) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string
  ));
}
