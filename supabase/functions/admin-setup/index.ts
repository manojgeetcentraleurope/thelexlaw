import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminSetupKey = Deno.env.get("ADMIN_SETUP_KEY");
  const adminBootstrapKey = Deno.env.get("ADMIN_BOOTSTRAP_KEY");

  const admin = createClient(supabaseUrl, serviceKey);

  try {
    // Check if any admin exists
    const { count, error: countError } = await admin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");

    if (countError) throw countError;

    if (req.method === "GET") {
      return new Response(JSON.stringify({ available: (count ?? 0) === 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if ((count ?? 0) > 0) {
      return new Response(
        JSON.stringify({ error: "Admin already exists" }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = await req.json();
    const { full_name, email, password, setup_key } = body ?? {};

    if (!full_name || !email || !password || !setup_key) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const keyOk =
      (!!adminSetupKey && setup_key === adminSetupKey) ||
      (!!adminBootstrapKey && setup_key === adminBootstrapKey);
    if (!keyOk) {
      return new Response(JSON.stringify({ error: "Invalid setup key" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return new Response(JSON.stringify({ error: "Password must be at least 8 characters" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create auth user (email pre-confirmed so they can log in immediately)
    const { data: userData, error: userError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { display_name: full_name },
    });

    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: userError?.message ?? "Failed to create user" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = userData.user.id;

    // Insert admin role
    const { error: roleError } = await admin
      .from("user_roles")
      .insert({ user_id: userId, role: "admin" });

    if (roleError) {
      await admin.auth.admin.deleteUser(userId);
      throw roleError;
    }

    // Insert admin profile
    const { error: profileError } = await admin
      .from("admin_profiles")
      .insert({ user_id: userId, display_name: full_name });

    if (profileError) {
      // Non-fatal — role is set
      console.error("admin_profiles insert failed:", profileError);
    }

    return new Response(JSON.stringify({ success: true, user_id: userId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("admin-setup error:", err);
    return new Response(JSON.stringify({ error: String((err as Error).message ?? err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
