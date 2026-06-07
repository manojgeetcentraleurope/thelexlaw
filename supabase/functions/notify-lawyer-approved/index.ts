import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

interface Payload {
  registration_id?: string;
  email?: string;
  name?: string;
  redirect_to?: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Require an authenticated admin caller
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
    const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const userClient = createClient(SUPABASE_URL, ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: claims, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claims?.claims?.sub) {
      return json({ error: 'Unauthorized' }, 401);
    }
    const callerId = claims.claims.sub as string;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    // Verify caller is an admin
    const { data: roleRows } = await admin
      .from('user_roles')
      .select('role')
      .eq('user_id', callerId)
      .eq('role', 'admin');
    if (!roleRows?.length) {
      return json({ error: 'Forbidden' }, 403);
    }

    const body = (await req.json().catch(() => ({}))) as Payload;
    let { email, name, redirect_to } = body;

    // Resolve from registration if needed
    if (!email && body.registration_id) {
      const { data: reg } = await admin
        .from('lawyer_registrations')
        .select('email, name')
        .eq('id', body.registration_id)
        .maybeSingle();
      if (reg) {
        email = reg.email;
        name = name || reg.name;
      }
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: 'Valid email required' }, 400);
    }

    const origin =
      req.headers.get('origin') ||
      req.headers.get('referer')?.split('/').slice(0, 3).join('/') ||
      '';
    const finalRedirect = redirect_to || `${origin}/sign-in`;

    // Send a magic-link / invite email using default Supabase auth emails.
    // signInWithOtp with shouldCreateUser:true creates the auth user if missing.
    const anonForOtp = createClient(SUPABASE_URL, ANON_KEY);
    const { error: otpErr } = await anonForOtp.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: finalRedirect,
        data: { role: 'lawyer', display_name: name },
      },
    });

    if (otpErr) {
      console.error('signInWithOtp failed', otpErr);
      return json({ error: otpErr.message }, 500);
    }

    return json({ ok: true, email });
  } catch (e) {
    console.error('notify-lawyer-approved error', e);
    return json({ error: (e as Error).message }, 500);
  }
});

function json(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
