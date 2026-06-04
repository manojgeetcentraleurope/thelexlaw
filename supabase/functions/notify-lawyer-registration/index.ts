import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    const { registration_id } = await req.json();
    if (!registration_id) {
      return new Response(JSON.stringify({ error: 'registration_id required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: reg } = await supabase
      .from('lawyer_registrations')
      .select('name, email, phone, city, state, bar_council_number, experience_years, specializations, bio')
      .eq('id', registration_id)
      .maybeSingle();

    if (!reg) {
      return new Response(JSON.stringify({ error: 'registration not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: admins } = await supabase
      .from('admin_profiles')
      .select('email, full_name');

    const adminEmails = (admins || []).map((a: any) => a.email).filter(Boolean);
    const fallback = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
    if (fallback) adminEmails.push(fallback);

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
    if (!RESEND_API_KEY || adminEmails.length === 0) {
      console.log('No RESEND_API_KEY or admin recipients; skipping email', { adminEmails: adminEmails.length });
      return new Response(JSON.stringify({ ok: true, skipped: true }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const specs = Array.isArray(reg.specializations) ? reg.specializations.join(', ') : '';
    const html = `
      <h2>New Lawyer Registration — TheLexLaw</h2>
      <p><strong>${reg.name}</strong> just registered and is awaiting verification.</p>
      <ul>
        <li><strong>Email:</strong> ${reg.email}</li>
        <li><strong>Phone:</strong> ${reg.phone}</li>
        <li><strong>Location:</strong> ${reg.city}, ${reg.state}</li>
        <li><strong>Bar Council #:</strong> ${reg.bar_council_number}</li>
        <li><strong>Experience:</strong> ${reg.experience_years} years</li>
        <li><strong>Specializations:</strong> ${specs}</li>
      </ul>
      ${reg.bio ? `<p>${reg.bio}</p>` : ''}
      <p><a href="https://thelexlaw.lovable.app/admin/registrations">Review in admin panel →</a></p>
    `;

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'TheLexLaw <onboarding@resend.dev>',
        to: adminEmails,
        subject: `New lawyer registration: ${reg.name}`,
        html,
      }),
    });

    const result = await res.json().catch(() => ({}));
    return new Response(JSON.stringify({ ok: res.ok, result }), {
      status: res.ok ? 200 : 502,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('notify-lawyer-registration error', e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
