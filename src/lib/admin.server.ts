import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function requireAdmin(ctx: { supabase: SupabaseClient<Database>; userId: string; claims: { email?: unknown } }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (!data) throw new Error("Forbidden");
  const actorEmail = typeof ctx.claims.email === "string" ? ctx.claims.email : null;
  const audit = async (action: string, targetType: string, targetId: string | null, details: Record<string, unknown> = {}) => {
    const { error } = await supabaseAdmin.from("audit_log").insert({ actor_id: ctx.userId, actor_email: actorEmail, action, target_type: targetType, target_id: targetId, details: details as Json });
    if (error) console.error("audit insert failed", error);
  };
  return { db: supabaseAdmin, audit };
}
