import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RESERVED_SLUGS = [
  'www', 'admin', 'api', 'app', 'mail', 'support', 'blog', 'help',
  'legal', 'login', 'signup', 'dashboard', 'lawyer', 'lawyers',
  'thelexlaw', 'lexlaw', 'lex', 'chat', 'tools', 'pricing', 'about',
  'contact', 'register-lawyer', 'for-lawyers', 'student-hub', 'enterprise',
  'ipc', 'crpc', 'bare-acts', 'templates', 'judgments', 'case-library',
];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { slug } = await req.json();
    const s = String(slug || '').trim().toLowerCase();

    if (!/^[a-z0-9-]{3,40}$/.test(s)) {
      return new Response(JSON.stringify({ available: false, reason: 'Use 3–40 lowercase letters, numbers, hyphens.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (RESERVED_SLUGS.includes(s) || s.startsWith('-') || s.endsWith('-')) {
      return new Response(JSON.stringify({ available: false, reason: 'This slug is reserved.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data } = await supabase.from('lawyer_profiles').select('id').eq('slug', s).maybeSingle();

    return new Response(
      JSON.stringify({ available: !data, reason: data ? 'This slug is already taken.' : null }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ available: false, reason: 'Check failed.' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
