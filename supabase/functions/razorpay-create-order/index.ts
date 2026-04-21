// Razorpay create-order — DORMANT scaffold.
// Activates automatically once RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET secrets are added.
// Until then, returns 503 with a clear message and the client falls back to UPI checkout.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!keyId || !keySecret) {
      return new Response(
        JSON.stringify({
          error: "razorpay_not_configured",
          message: "Razorpay test keys not set. Use UPI checkout instead.",
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = await req.json().catch(() => ({}));
    const { product_slug, payer_email, payer_phone, payer_name, lawyer_id } = body ?? {};
    if (!product_slug) {
      return new Response(JSON.stringify({ error: "missing product_slug" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: product, error: pErr } = await supabase
      .from("products")
      .select("*")
      .eq("slug", product_slug)
      .eq("is_active", true)
      .maybeSingle();
    if (pErr || !product) {
      return new Response(JSON.stringify({ error: "product_not_found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Insert payment intent first (idempotent receipt)
    const { data: payment, error: payErr } = await supabase
      .from("payments")
      .insert({
        product_slug: product.slug,
        product_type: product.product_type,
        amount_paise: product.amount_paise,
        method: "razorpay",
        status: "pending",
        payer_email,
        payer_phone,
        payer_name,
        lawyer_id: lawyer_id ?? null,
      })
      .select("id")
      .single();
    if (payErr || !payment) throw new Error(payErr?.message ?? "payment insert failed");

    // Create Razorpay order
    const auth = btoa(`${keyId}:${keySecret}`);
    const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: product.amount_paise,
        currency: "INR",
        receipt: payment.id,
        notes: { product_slug, lawyer_id: lawyer_id ?? "" },
      }),
    });
    const orderJson = await orderRes.json();
    if (!orderRes.ok) {
      await supabase.from("payments").update({ status: "failed", notes: JSON.stringify(orderJson) }).eq("id", payment.id);
      throw new Error(`razorpay order failed: ${JSON.stringify(orderJson)}`);
    }

    await supabase
      .from("payments")
      .update({ razorpay_order_id: orderJson.id })
      .eq("id", payment.id);

    return new Response(
      JSON.stringify({
        payment_id: payment.id,
        order_id: orderJson.id,
        amount_paise: product.amount_paise,
        currency: "INR",
        key_id: keyId,
        product_name: product.name,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
