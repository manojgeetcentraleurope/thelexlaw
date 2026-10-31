// Sends email notifications (lawyer + client) when a subdomain inquiry is submitted.
// WhatsApp is delivered as a wa.me deep link inside the lawyer email.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";
const FROM_ADDRESS = "TheLexLaw <notify@thelexlaw.com>";

// Mirror of src/lib/lawyerService.ts formatLawyerName — exactly one "Adv." prefix.
function formatLawyerName(name: string): string {
  const clean = (name || "").replace(/^\s*(adv\.?|advocate)\s+/i, "").trim();
  return `Adv. ${clean}`;
}

async function sendEmail(to: string, subject: string, html: string) {
  const res = await fetch(`${GATEWAY_URL}/emails`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": RESEND_API_KEY!,
    },
    body: JSON.stringify({ from: FROM_ADDRESS, to: [to], subject, html }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Resend ${res.status}: ${JSON.stringify(data)}`);
  return data;
}

function esc(s: string | null | undefined) {
  return (s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (!RESEND_API_KEY || !LOVABLE_API_KEY) throw new Error("Email credentials not configured");

    const { inquiry_id } = await req.json();
    if (!inquiry_id) throw new Error("inquiry_id required");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: inq, error: inqErr } = await supabase
      .from("subdomain_inquiries")
      .select("*")
      .eq("id", inquiry_id)
      .single();
    if (inqErr || !inq) throw new Error(`Inquiry not found: ${inqErr?.message}`);

    // Resolve lawyer contact info
    let lawyerEmail = "";
    let lawyerName = "Advocate";
    let lawyerPhone = "";
    if (inq.lawyer_id) {
      const { data: lw } = await supabase
        .from("lawyers")
        .select("name,email,phone,whatsapp")
        .eq("id", inq.lawyer_id)
        .maybeSingle();
      if (lw) {
        lawyerEmail = lw.email || "";
        lawyerName = lw.name || lawyerName;
        lawyerPhone = (lw.whatsapp || lw.phone || "").replace(/[^0-9]/g, "");
      }
    }
    if (!lawyerEmail || !lawyerPhone) {
      // Fall back to registration record
      const { data: reg } = await supabase
        .from("lawyer_registrations")
        .select("name,email,phone")
        .eq("id", inq.lawyer_id)
        .maybeSingle();
      if (reg) {
        lawyerEmail = lawyerEmail || reg.email || "";
        lawyerName = lawyerName === "Advocate" ? reg.name || lawyerName : lawyerName;
        lawyerPhone = lawyerPhone || (reg.phone || "").replace(/[^0-9]/g, "");
      }
    }

    const submittedAt = new Date(inq.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    const subdomainUrl = `https://${inq.slug}.thelexlaw.com`;
    const inboxUrl = `https://thelexlaw.lovable.app/my-web-presence`;

    // Build WhatsApp deep link for the lawyer to reply to client
    const clientWa = (inq.visitor_phone || "").replace(/[^0-9]/g, "");
    const waReplyMsg = encodeURIComponent(
      `Hi ${inq.visitor_name}, this is ${formatLawyerName(lawyerName)}. I received your inquiry via ${subdomainUrl} and would like to help.`,
    );
    const waReplyLink = clientWa ? `https://wa.me/${clientWa.length === 10 ? "91" + clientWa : clientWa}?text=${waReplyMsg}` : "";

    // ----- Lawyer email -----
    const lawyerHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;color:#1a202c">
        <div style="background:#1a365d;color:#fff;padding:20px;border-radius:8px 8px 0 0">
          <h2 style="margin:0">New inquiry from your website</h2>
          <p style="margin:4px 0 0;opacity:.85">${esc(subdomainUrl)}</p>
        </div>
        <div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 8px 8px;background:#fff">
          <p>Hello <strong>${esc(lawyerName)}</strong>,</p>
          <p>You have a new client inquiry:</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0">
            <tr><td style="padding:8px;background:#f7fafc;width:120px"><b>Name</b></td><td style="padding:8px">${esc(inq.visitor_name)}</td></tr>
            <tr><td style="padding:8px;background:#f7fafc"><b>Phone</b></td><td style="padding:8px">${esc(inq.visitor_phone) || "—"}</td></tr>
            <tr><td style="padding:8px;background:#f7fafc"><b>Email</b></td><td style="padding:8px">${esc(inq.visitor_email) || "—"}</td></tr>
            <tr><td style="padding:8px;background:#f7fafc"><b>Submitted</b></td><td style="padding:8px">${esc(submittedAt)} IST</td></tr>
          </table>
          <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:14px;margin:14px 0;border-radius:4px">
            <p style="margin:0 0 6px;font-size:12px;color:#92400e;text-transform:uppercase;letter-spacing:.5px"><b>Client message</b></p>
            <p style="margin:0;white-space:pre-wrap">${esc(inq.inquiry_text)}</p>
          </div>
          <div style="text-align:center;margin:24px 0">
            ${waReplyLink ? `<a href="${waReplyLink}" style="display:inline-block;background:#25D366;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;margin:4px">Reply on WhatsApp</a>` : ""}
            <a href="${inboxUrl}" style="display:inline-block;background:#1a365d;color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:600;margin:4px">View in inbox</a>
          </div>
          <p style="font-size:12px;color:#718096;margin-top:24px">Your site: <a href="${subdomainUrl}" style="color:#1a365d">${esc(subdomainUrl)}</a></p>
        </div>
      </div>`;

    // ----- Client email -----
    const clientHtml = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;color:#1a202c">
        <div style="background:#1a365d;color:#fff;padding:20px;border-radius:8px 8px 0 0">
          <h2 style="margin:0">Your inquiry has been received</h2>
        </div>
        <div style="border:1px solid #e2e8f0;border-top:0;padding:24px;border-radius:0 0 8px 8px;background:#fff">
          <p>Hello <strong>${esc(inq.visitor_name)}</strong>,</p>
          <p>Your inquiry has been received by <strong>${esc(formatLawyerName(lawyerName))}</strong>. They will contact you within 2 hours.</p>
          <div style="background:#f7fafc;padding:14px;margin:14px 0;border-radius:4px">
            <p style="margin:0 0 6px;font-size:12px;color:#4a5568;text-transform:uppercase;letter-spacing:.5px"><b>Your message</b></p>
            <p style="margin:0;white-space:pre-wrap">${esc(inq.inquiry_text)}</p>
          </div>
          <p style="font-size:13px;color:#4a5568">If you don't hear back, you can also call directly: <a href="tel:+${esc(lawyerPhone)}" style="color:#1a365d">+${esc(lawyerPhone)}</a></p>
          <p style="font-size:12px;color:#718096;margin-top:24px">Thank you for using TheLexLaw.</p>
        </div>
      </div>`;

    const results: Record<string, { status: string; at: string; error?: string }> = {};

    // Send lawyer email
    if (lawyerEmail) {
      try {
        await sendEmail(lawyerEmail, `New client inquiry from ${inq.visitor_name}`, lawyerHtml);
        results.lawyer = { status: "sent", at: new Date().toISOString() };
      } catch (e) {
        results.lawyer = { status: "failed", at: new Date().toISOString(), error: String(e) };
      }
    } else {
      results.lawyer = { status: "failed", at: new Date().toISOString(), error: "No lawyer email" };
    }

    // Send client email
    if (inq.visitor_email) {
      try {
        await sendEmail(inq.visitor_email, `Inquiry received by ${formatLawyerName(lawyerName)}`, clientHtml);
        results.client = { status: "sent", at: new Date().toISOString() };
      } catch (e) {
        results.client = { status: "failed", at: new Date().toISOString(), error: String(e) };
      }
    } else {
      results.client = { status: "skipped", at: new Date().toISOString() };
    }

    // WhatsApp = wa.me link only (no API send), mark accordingly
    await supabase
      .from("subdomain_inquiries")
      .update({
        email_status: results.lawyer.status,
        email_sent_at: results.lawyer.status === "sent" ? results.lawyer.at : null,
        client_email_status: results.client.status,
        client_email_sent_at: results.client.status === "sent" ? results.client.at : null,
        whatsapp_status: waReplyLink ? "link_generated" : "no_phone",
        whatsapp_sent_at: waReplyLink ? new Date().toISOString() : null,
        notification_error: [results.lawyer.error, results.client.error].filter(Boolean).join(" | ") || null,
      })
      .eq("id", inquiry_id);

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("notify-subdomain-inquiry error:", e);
    return new Response(JSON.stringify({ success: false, error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
