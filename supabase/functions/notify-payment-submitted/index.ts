// Notifies admin (email + optional WhatsApp deep link) when a lawyer submits
// a UPI UTR for verification.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const RESEND_GATEWAY = 'https://connector-gateway.lovable.dev/resend';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { payment_id } = await req.json().catch(() => ({}));
    if (!payment_id) return json({ error: 'payment_id required' }, 400);

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: p, error } = await admin
      .from('payments')
      .select('id, product_slug, amount_paise, upi_utr, payer_name, payer_email, payer_phone, lawyer_id, status, created_at')
      .eq('id', payment_id)
      .maybeSingle();

    if (error || !p) return json({ error: 'payment not found' }, 404);

    let lawyerName = p.payer_name ?? '(unknown)';
    if (p.lawyer_id) {
      const { data: l } = await admin.from('lawyers').select('name').eq('id', p.lawyer_id).maybeSingle();
      if (l?.name) lawyerName = l.name;
    }

    const amountRupees = (p.amount_paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const ADMIN_EMAIL = Deno.env.get('ADMIN_NOTIFY_EMAIL') || 'admin@thelexlaw.com';
    const ADMIN_WHATSAPP = (Deno.env.get('ADMIN_NOTIFY_WHATSAPP') || '').replace(/[^0-9]/g, '');
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

    let emailStatus: 'sent' | 'skipped' | 'failed' = 'skipped';
    if (LOVABLE_API_KEY && RESEND_API_KEY) {
      const html = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a">
          <h2 style="color:#1E40AF;margin:0 0 12px">New UPI payment awaiting verification</h2>
          <table style="border-collapse:collapse;margin:16px 0;font-size:14px">
            <tr><td style="padding:4px 8px;color:#64748b">Payer</td><td style="padding:4px 8px"><strong>${escapeHtml(lawyerName)}</strong></td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Product</td><td style="padding:4px 8px">${escapeHtml(p.product_slug)}</td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Amount</td><td style="padding:4px 8px"><strong>₹${amountRupees}</strong></td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">UTR</td><td style="padding:4px 8px"><code>${escapeHtml(p.upi_utr ?? '—')}</code></td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Email</td><td style="padding:4px 8px">${escapeHtml(p.payer_email ?? '—')}</td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Phone</td><td style="padding:4px 8px">${escapeHtml(p.payer_phone ?? '—')}</td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Ref</td><td style="padding:4px 8px"><code>${p.id}</code></td></tr>
          </table>
          <p><a href="https://thelexlaw.com/admin/payments" style="background:#1E40AF;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Review in admin</a></p>
        </div>`;
      try {
        const res = await fetch(`${RESEND_GATEWAY}/emails`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            'X-Connection-Api-Key': RESEND_API_KEY,
          },
          body: JSON.stringify({
            from: 'TheLexLaw Payments <onboarding@resend.dev>',
            to: [ADMIN_EMAIL],
            subject: `[Verify] ₹${amountRupees} — ${lawyerName} — UTR ${p.upi_utr ?? ''}`,
            html,
          }),
        });
        emailStatus = res.ok ? 'sent' : 'failed';
        if (!res.ok) console.error('resend failed', res.status, await res.text());
      } catch (e) {
        console.error('resend error', e);
        emailStatus = 'failed';
      }
    }

    const waLink = ADMIN_WHATSAPP
      ? `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(
          `New UPI payment awaiting verification\n${lawyerName} · ₹${amountRupees}\nUTR: ${p.upi_utr ?? ''}\nhttps://thelexlaw.com/admin/payments`,
        )}`
      : null;

    return json({ ok: true, email: emailStatus, whatsapp_link: waLink });
  } catch (e) {
    console.error('notify-payment-submitted error', e);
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
