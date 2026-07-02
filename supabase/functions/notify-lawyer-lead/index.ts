import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const RESEND_GATEWAY = 'https://connector-gateway.lovable.dev/resend';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { lead_id } = await req.json().catch(() => ({}));
    if (!lead_id) return json({ error: 'lead_id required' }, 400);

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: lead, error: leadErr } = await admin
      .from('lawyer_leads')
      .select('*, lawyers:lawyer_id ( id, name, email, phone, whatsapp )')
      .eq('id', lead_id)
      .maybeSingle();

    if (leadErr || !lead) return json({ error: 'Lead not found' }, 404);

    const lawyer = (lead as any).lawyers;
    const lawyerEmail: string | null = lawyer?.email ?? null;
    const lawyerWhatsapp: string | null = lawyer?.whatsapp ?? lawyer?.phone ?? null;

    // Build WhatsApp deep link the lawyer can forward if needed
    const waNumber = (lawyerWhatsapp || '').replace(/[^0-9]/g, '');
    const waMsg = encodeURIComponent(
      `New lead from TheLexLaw\n\n${lead.requester_name} (${lead.requester_phone})\n\n${lead.issue_summary}`,
    );
    const waLink = waNumber ? `https://wa.me/${waNumber}?text=${waMsg}` : null;

    // Send email via Resend connector if configured
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

    let emailStatus: 'sent' | 'skipped' | 'failed' = 'skipped';
    if (lawyerEmail && LOVABLE_API_KEY && RESEND_API_KEY) {
      const html = `
        <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a">
          <h2 style="color:#1E40AF;margin:0 0 12px">New client lead from TheLexLaw</h2>
          <p>Hi ${escapeHtml(lawyer?.name ?? 'Advocate')},</p>
          <p>You have a new callback request from a visitor who was matched with your profile.</p>
          <table style="border-collapse:collapse;margin:16px 0;font-size:14px">
            <tr><td style="padding:4px 8px;color:#64748b">Name</td><td style="padding:4px 8px"><strong>${escapeHtml(lead.requester_name)}</strong></td></tr>
            <tr><td style="padding:4px 8px;color:#64748b">Phone</td><td style="padding:4px 8px"><strong>${escapeHtml(lead.requester_phone)}</strong></td></tr>
            ${lead.requester_email ? `<tr><td style="padding:4px 8px;color:#64748b">Email</td><td style="padding:4px 8px">${escapeHtml(lead.requester_email)}</td></tr>` : ''}
            ${lead.city ? `<tr><td style="padding:4px 8px;color:#64748b">City</td><td style="padding:4px 8px">${escapeHtml(lead.city)}</td></tr>` : ''}
            ${lead.legal_area ? `<tr><td style="padding:4px 8px;color:#64748b">Area</td><td style="padding:4px 8px">${escapeHtml(lead.legal_area)}</td></tr>` : ''}
          </table>
          <p style="background:#f1f5f9;padding:12px;border-radius:8px;white-space:pre-wrap">${escapeHtml(lead.issue_summary)}</p>
          <p style="margin-top:24px">
            <a href="tel:${escapeHtml(lead.requester_phone)}" style="background:#1E40AF;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;margin-right:8px">Call now</a>
            <a href="https://wa.me/${(lead.requester_phone).replace(/[^0-9]/g,'')}" style="background:#25D366;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">WhatsApp</a>
          </p>
          <p style="font-size:12px;color:#64748b;margin-top:24px">
            Reply within a few hours to convert this lead. Log in to your dashboard to update status.
          </p>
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
            from: 'TheLexLaw Leads <onboarding@resend.dev>',
            to: [lawyerEmail],
            subject: `New lead: ${lead.requester_name} needs help${lead.legal_area ? ` (${lead.legal_area})` : ''}`,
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

    return json({ ok: true, email: emailStatus, whatsapp_link: waLink });
  } catch (e) {
    console.error('notify-lawyer-lead error', e);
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
  return s.replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string
  ));
}
