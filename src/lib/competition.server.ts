import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { generateCode, normalizePhone, type RegistrationInput } from "./registration";

export type RegisterResult =
  | { ok: true; code: string; title: string; leaderName: string; partnerName: string; stage: string }
  | { ok: false; error: string; duplicate?: boolean };

export async function createRegistration(d: RegistrationInput): Promise<RegisterResult> {
  const emails = [d.leader.email, d.partner.email];
  const phones = [normalizePhone(d.leader.phone), normalizePhone(d.partner.phone)];
  const list = emails.map((e) => `"${e}"`).join(",");
  const plist = phones.map((p) => `"${p}"`).join(",");
  const { data: dup, error: dupErr } = await supabaseAdmin
    .from("registrations")
    .select("id")
    .or(`leader_email.in.(${list}),partner_email.in.(${list}),leader_phone.in.(${plist}),partner_phone.in.(${plist})`)
    .limit(1);
  if (dupErr) {
    console.error("duplicate check failed", dupErr);
    return { ok: false, error: "We couldn't check for an existing registration. Please try again." };
  }
  if (dup && dup.length > 0) {
    return {
      ok: false,
      duplicate: true,
      error:
        "One of these email addresses or mobile numbers is already part of a registered team. Each person can be in one team only. If you've lost your registration ID, contact the organisers from the Contact page.",
    };
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    const code = generateCode();
    const nowIso = new Date().toISOString();
    const { data, error } = await supabaseAdmin
      .from("registrations")
      .insert({
        registration_code: code,
        leader_name: d.leader.name, leader_email: d.leader.email, leader_phone: phones[0]!,
        leader_college: d.leader.college, leader_degree: d.leader.degree, leader_department: d.leader.department, leader_year: d.leader.year,
        leader_city: d.leader.city, leader_state: d.leader.state,
        leader_ug_eligible: true,
        partner_name: d.partner.name, partner_email: d.partner.email, partner_phone: phones[1]!,
        partner_college: d.partner.college, partner_degree: d.partner.degree, partner_department: d.partner.department, partner_year: d.partner.year,
        partner_city: d.partner.city, partner_state: d.partner.state,
        partner_ug_eligible: true,
        project_title: d.project.title, problem_statement: d.project.problem, project_description: d.project.description,
        innovation: d.project.innovation, technology: d.project.technology, development_stage: d.project.stage,
        demo_link: d.project.demo || null,
        rules_accepted: true,
        rules_accepted_at: nowIso,
        consent: true,
        consent_at: nowIso,
      })
      .select("id, registration_code")
      .single();
    if (error) {
      if (error.code === "23505" && error.message.includes("registration_code")) continue;
      if (error.code === "23505")
        return { ok: false, duplicate: true, error: "This Team Leader email is already registered. If you've lost your registration ID, contact the organisers." };
      console.error("registration insert failed", error);
      return { ok: false, error: "Your registration could not be saved. Please try again." };
    }
    const body = `Hello ${d.leader.name},\n\nYour team (${d.leader.name} & ${d.partner.name}) is registered for APPATHON.\nRegistration ID: ${data.registration_code}\nProject: ${d.project.title}\n\nKeep this ID: you need it with your registered email to submit your project.`;
    const { error: qErr } = await supabaseAdmin.from("email_queue").insert(
      emails.map((to) => ({ kind: "registration_confirmation", to_email: to, subject: `APPATHON registration ${data.registration_code}`, body, registration_id: data.id })),
    );
    if (qErr) console.error("email queue insert failed", qErr);
    return { ok: true, code: data.registration_code, title: d.project.title, leaderName: d.leader.name, partnerName: d.partner.name, stage: d.project.stage };
  }
  return { ok: false, error: "Your registration could not be saved. Please try again." };
}

export type VerifiedTeam = { id: string; code: string; title: string; leaderName: string; partnerName: string; alreadySubmitted: boolean };

export async function findTeam(code: string, email: string): Promise<VerifiedTeam | null> {
  const { data, error } = await supabaseAdmin
    .from("registrations")
    .select("id, registration_code, project_title, leader_name, partner_name, leader_email, partner_email, status")
    .eq("registration_code", code)
    .maybeSingle();
  if (error) throw new Error("Lookup failed");
  if (!data) return null;
  if (data.leader_email.toLowerCase() !== email && data.partner_email.toLowerCase() !== email) return null;
  if (data.status === "withdrawn" || data.status === "disqualified") return null;
  const { count } = await supabaseAdmin.from("projects").select("id", { count: "exact", head: true }).eq("registration_id", data.id);
  return { id: data.id, code: data.registration_code, title: data.project_title, leaderName: data.leader_name, partnerName: data.partner_name, alreadySubmitted: (count ?? 0) > 0 };
}

export type TeamByCode = { id: string; code: string; title: string; description: string; leaderName: string; partnerName: string; college: string; partnerCollege: string; submittedAt: string | null; fileCount: number };

export async function findTeamByCode(code: string): Promise<TeamByCode | null> {
  const { data, error } = await supabaseAdmin
    .from("registrations")
    .select("id, registration_code, project_title, project_description, leader_name, partner_name, leader_college, partner_college, status")
    .eq("registration_code", code)
    .maybeSingle();
  if (error) throw new Error("Lookup failed");
  if (!data || data.status === "withdrawn" || data.status === "disqualified") return null;
  const { data: proj } = await supabaseAdmin.from("projects").select("submitted_at, files").eq("registration_id", data.id).maybeSingle();
  return {
    id: data.id, code: data.registration_code, title: data.project_title, description: data.project_description,
    leaderName: data.leader_name, partnerName: data.partner_name, college: data.leader_college, partnerCollege: data.partner_college,
    submittedAt: proj?.submitted_at ?? null, fileCount: Array.isArray(proj?.files) ? proj.files.length : 0,
  };
}

const hits = new Map<string, number[]>();
/** Simple per-instance sliding-window limiter. Returns true when the caller is over the limit. */
export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return list.length > max;
}
