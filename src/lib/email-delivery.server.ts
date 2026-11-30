import { supabaseAdmin } from "@/integrations/supabase/client.server";

/**
 * Future queue worker. Nothing imports or invokes this module yet: registration and
 * submission only enqueue messages. Delivery additionally requires explicit opt-in,
 * a server-only Resend key, and a verified sender address.
 */
export async function processEmailQueue(limit = 20) {
  if (process.env["EMAIL_DELIVERY_ENABLED"] !== "true") {
    return { ok: false as const, status: "disabled" as const, processed: 0 };
  }

  const apiKey = process.env["RESEND_API_KEY"]?.trim();
  const senderEmail = process.env["RESEND_FROM_EMAIL"]?.trim();
  if (!apiKey || !senderEmail) {
    return { ok: false as const, status: "not_configured" as const, processed: 0 };
  }

  const senderName = process.env["RESEND_SENDER_NAME"]?.trim() || "APPATHON";
  const replyTo = process.env["RESEND_REPLY_TO_EMAIL"]?.trim();
  const batchSize = Math.max(1, Math.min(50, Math.trunc(limit) || 20));
  const { data: messages, error } = await supabaseAdmin
    .from("email_queue")
    .select("*")
    .eq("status", "queued")
    .order("created_at", { ascending: true })
    .limit(batchSize);
  if (error) throw new Error("Could not read the email queue");

  let sent = 0;
  let failed = 0;
  for (const message of messages ?? []) {
    // Claim each row before sending so another worker cannot deliver the same queued row.
    const { data: claim, error: claimError } = await supabaseAdmin
      .from("email_queue")
      .update({ status: "sending", error_details: null })
      .eq("id", message.id)
      .eq("status", "queued")
      .select("id")
      .maybeSingle();
    if (claimError) throw new Error("Could not claim a queued email");
    if (!claim) continue;

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `${senderName} <${senderEmail}>`,
          to: [message.to_email],
          subject: message.subject,
          text: message.body,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });
      const providerResponse = await response.text();
      if (!response.ok) {
        const details = `Resend [${response.status}]: ${providerResponse.slice(0, 1000)}`;
        await supabaseAdmin.from("email_queue").update({ status: "failed", error_details: details, sent_at: null }).eq("id", message.id);
        failed += 1;
        continue;
      }

      const { error: sentError } = await supabaseAdmin
        .from("email_queue")
        .update({ status: "sent", sent_at: new Date().toISOString(), error_details: null })
        .eq("id", message.id);
      if (sentError) throw new Error("Resend accepted the message, but its delivery status could not be saved");
      sent += 1;
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : "The email provider could not be reached";
      await supabaseAdmin.from("email_queue").update({ status: "failed", error_details: detail.slice(0, 1000), sent_at: null }).eq("id", message.id);
      failed += 1;
    }
  }

  return { ok: true as const, status: "completed" as const, processed: sent + failed, sent, failed };
}
