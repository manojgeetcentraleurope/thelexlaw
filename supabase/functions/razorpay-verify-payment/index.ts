// Razorpay signature verification — DORMANT scaffold.
// Activates once RAZORPAY_KEY_SECRET is configured.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");
    if (!keySecret) {
      return new Response(
        JSON.stringify({ error: "razorpay_not_configured" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = await req.json().catch(() => ({}));
    const { payment_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {};
    if (!payment_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(JSON.stringify({ error: "missing fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const expected = await hmacSha256Hex(keySecret, `${razorpay_order_id}|${razorpay_payment_id}`);
    if (expected !== razorpay_signature) {
      return new Response(JSON.stringify({ error: "invalid_signature" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: payment, error: pErr } = await supabase
      .from("payments")
      .update({
        status: "verified",
        razorpay_payment_id,
        razorpay_signature,
        verified_at: new Date().toISOString(),
      })
      .eq("id", payment_id)
      .eq("razorpay_order_id", razorpay_order_id)
      .select("id, product_type, lawyer_id, product_slug")
      .single();

    if (pErr || !payment) throw new Error(pErr?.message ?? "payment not found");

    // Auto-activate lawyer premium
    if (payment.lawyer_id && payment.product_slug?.startsWith("lawyer_premium")) {
      const yearly = payment.product_slug.includes("yearly");
      const days = yearly ? 365 : 30;
      const start = new Date();
      const end = new Date(start.getTime() + days * 86400_000);
      // premium_plan is CHECK-constrained to monthly | quarterly | annual.
      await supabase
        .from("lawyers")
        .update({
          is_premium: true,
          premium_plan: yearly ? "annual" : "monthly",
          premium_start_date: start.toISOString().slice(0, 10),
          premium_end_date: end.toISOString().slice(0, 10),
        })
        .eq("id", payment.lawyer_id);
    }

    return new Response(JSON.stringify({ status: "verified", payment_id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
