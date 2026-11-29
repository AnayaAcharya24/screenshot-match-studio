import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { scoreSchema, totalScore } from "./criteria";
import { SETTING_FIELDS } from "./content";
import type { AdminData, AuditRow, ProjectFile } from "./admin-types";

const statusEnum = z.enum(["pending", "approved", "rejected", "shortlisted"]);

export const adminWhoAmI = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return { isAdmin: !!data };
  });

export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminData> => {
    const { requireAdmin } = await import("./admin.server");
    const { normStatus } = await import("./admin-logic");
    const { db } = await requireAdmin(context);
    const [regs, projs, judges, asg, evals, emails, anns, sets] = await Promise.all([
      db.from("registrations").select("*").order("created_at", { ascending: false }).limit(3000),
      db.from("projects").select("*").order("submitted_at", { ascending: false }).limit(3000),
      db.from("judges").select("*").order("created_at"),
      db.from("judge_assignments").select("judge_id, project_id"),
      db.from("evaluations").select("*"),
      db.from("email_queue").select("*").order("created_at", { ascending: false }).limit(1000),
      db.from("announcements").select("*").order("created_at", { ascending: false }),
      db.from("site_settings").select("key, value"),
    ]);
    const err = [regs, projs, judges, asg, evals, emails, anns, sets].find((r) => r.error);
    if (err?.error) { console.error("admin load failed", err.error); throw new Error("Could not load admin data"); }
    const codeById = new Map((regs.data ?? []).map((r) => [r.id, r.registration_code]));
    return {
      registrations: (regs.data ?? []).map((r) => ({
        id: r.id, code: r.registration_code, status: normStatus(r.status), rawStatus: r.status, createdAt: r.created_at, category: "Social Impact",
        leader: { name: r.leader_name, email: r.leader_email, phone: r.leader_phone, college: r.leader_college, degree: r.leader_degree || null, department: r.leader_department, year: r.leader_year, city: r.leader_city, state: r.leader_state, ugEligible: r.leader_ug_eligible, role: "Team Leader" },
        partner: { name: r.partner_name, email: r.partner_email, phone: r.partner_phone, college: r.partner_college, degree: r.partner_degree || null, department: r.partner_department, year: r.partner_year, city: r.partner_city, state: r.partner_state, ugEligible: r.partner_ug_eligible, role: "Team Partner" },
        project: { title: r.project_title, problem: r.problem_statement, description: r.project_description, innovation: r.innovation, technology: r.technology, stage: r.development_stage, demo: r.demo_link },
        rulesAccepted: r.rules_accepted, rulesAcceptedAt: r.rules_accepted_at, consent: r.consent, consentAt: r.consent_at,
      })),
      projects: (projs.data ?? []).map((p) => ({
        id: p.id, registrationId: p.registration_id, code: p.registration_code ?? codeById.get(p.registration_id) ?? "", title: p.title, description: p.description,
        demoUrl: p.demo_url, videoUrl: p.video_url, status: p.status, submittedAt: p.submitted_at, acknowledged: p.acknowledged, acknowledgedAt: p.acknowledged_at,
        files: (Array.isArray(p.files) ? p.files : []).map((f) => {
          const o = (f ?? {}) as Record<string, unknown>;
          return { name: String(o["name"] ?? "file"), size: typeof o["size"] === "number" ? o["size"] : null, type: typeof o["type"] === "string" ? o["type"] : null, path: typeof o["path"] === "string" ? o["path"] : null } satisfies ProjectFile;
        }),
      })),
      judges: (judges.data ?? []).map((j) => ({ id: j.id, name: j.name, email: j.email, affiliation: j.affiliation, notes: j.notes })),
      assignments: (asg.data ?? []).map((a) => ({ judgeId: a.judge_id, projectId: a.project_id })),
      evaluations: (evals.data ?? []).map((e) => {
        const scores = { social_impact: e.social_impact, innovation: e.innovation, problem_solving: e.problem_solving, functional: e.functional, ui_ux: e.ui_ux, technical: e.technical, presentation: e.presentation };
        return { id: e.id, projectId: e.project_id, judgeId: e.judge_id, scores, total: totalScore(scores), comments: e.comments, updatedAt: e.updated_at };
      }),
      emails: (emails.data ?? []).map((m) => ({ id: m.id, kind: m.kind, to: m.to_email, subject: m.subject, registrationId: m.registration_id, status: m.status, createdAt: m.created_at, sentAt: m.sent_at, error: m.error_details })),
      announcements: (anns.data ?? []).map((a) => ({ id: a.id, title: a.title, body: a.body, pinned: a.pinned, published: a.published, createdAt: a.created_at })),
      settings: Object.fromEntries((sets.data ?? []).map((s) => [s.key, s.value])),
    };
  });

export const setRegistrationStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: statusEnum }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { data: before } = await db.from("registrations").select("status, registration_code").eq("id", data.id).maybeSingle();
    if (!before) throw new Error("Registration not found");
    const { error } = await db.from("registrations").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Could not update the status");
    await audit("registration.status", "registration", before.registration_code, { from: before.status, to: data.status });
    return { ok: true };
  });

export const setProjectStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), status: statusEnum }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { data: before } = await db.from("projects").select("status, registration_code").eq("id", data.id).maybeSingle();
    if (!before) throw new Error("Project not found");
    const { error } = await db.from("projects").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Could not update the status");
    await audit("project.status", "project", before.registration_code ?? data.id, { from: before.status, to: data.status });
    return { ok: true };
  });

export const getProjectFileUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ projectId: z.string().uuid(), path: z.string().min(1).max(400) }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db } = await requireAdmin(context);
    const { data: p } = await db.from("projects").select("registration_id, files").eq("id", data.projectId).maybeSingle();
    const listed = Array.isArray(p?.files) && p.files.some((f) => (f as Record<string, unknown> | null)?.["path"] === data.path);
    if (!p || !listed || !data.path.startsWith(`${p.registration_id}/`)) return { ok: false as const, error: "That file isn't part of this submission." };
    const { data: s, error } = await db.storage.from("project-files").createSignedUrl(data.path, 300);
    if (error || !s) return { ok: false as const, error: "This file is unavailable." };
    return { ok: true as const, url: s.signedUrl };
  });

const judgeInput = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().max(200).email().or(z.literal("")).optional(),
  affiliation: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(1000).optional(),
});
export const saveJudge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => judgeInput.parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const row = { name: data.name, email: data.email || null, affiliation: data.affiliation || null, notes: data.notes || null, updated_at: new Date().toISOString() };
    const res = data.id ? await db.from("judges").update(row).eq("id", data.id).select("id").single() : await db.from("judges").insert(row).select("id").single();
    if (res.error) throw new Error("Could not save the judge");
    await audit(data.id ? "judge.update" : "judge.create", "judge", res.data.id, { name: data.name });
    return { ok: true };
  });

export const deleteJudge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { count } = await db.from("evaluations").select("id", { count: "exact", head: true }).eq("judge_id", data.id);
    if ((count ?? 0) > 0) return { ok: false as const, error: "This judge has saved scores, so they can't be removed." };
    const { error } = await db.from("judges").delete().eq("id", data.id);
    if (error) throw new Error("Could not remove the judge");
    await audit("judge.delete", "judge", data.id);
    return { ok: true as const };
  });

export const setAssignment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ judgeId: z.string().uuid(), projectId: z.string().uuid(), assigned: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { error } = data.assigned
      ? await db.from("judge_assignments").upsert({ judge_id: data.judgeId, project_id: data.projectId }, { onConflict: "judge_id,project_id" })
      : await db.from("judge_assignments").delete().eq("judge_id", data.judgeId).eq("project_id", data.projectId);
    if (error) throw new Error("Could not update the assignment");
    await audit(data.assigned ? "judge.assign" : "judge.unassign", "project", data.projectId, { judgeId: data.judgeId });
    return { ok: true };
  });

export const saveEvaluation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => scoreSchema.extend({ projectId: z.string().uuid(), judgeId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { data: j } = await db.from("judges").select("id").eq("id", data.judgeId).maybeSingle();
    if (!j) throw new Error("Judge not found");
    const { projectId, judgeId, comments, ...scores } = data;
    const total = totalScore(scores);
    const { error } = await db.from("evaluations").upsert(
      { project_id: projectId, judge_id: judgeId, ...scores, total, comments: comments || null, updated_at: new Date().toISOString() },
      { onConflict: "project_id,judge_id" },
    );
    if (error) { console.error(error); throw new Error("Could not save the scores"); }
    await audit("score.save", "project", projectId, { judgeId, total });
    return { ok: true };
  });

const settingKeys = SETTING_FIELDS.map((f) => f.key) as [string, ...string[]];
export const saveSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ values: z.record(z.enum(settingKeys), z.string().trim().max(500)) }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const now = new Date().toISOString();
    const rows = Object.entries(data.values).map(([key, value]) => ({ key, value, updated_at: now }));
    if (!rows.length) return { ok: true };
    const { error } = await db.from("site_settings").upsert(rows, { onConflict: "key" });
    if (error) throw new Error("Could not save the settings");
    await audit("content.settings", "site_settings", null, { keys: rows.map((r) => r.key) });
    return { ok: true };
  });

export const saveAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(1).max(200), body: z.string().trim().max(4000), pinned: z.boolean(), published: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { id, ...row } = data;
    const res = id ? await db.from("announcements").update(row).eq("id", id).select("id").single() : await db.from("announcements").insert(row).select("id").single();
    if (res.error) throw new Error("Could not save the announcement");
    await audit(id ? "announcement.update" : "announcement.create", "announcement", res.data.id, { title: data.title, published: data.published });
    return { ok: true };
  });

export const deleteAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { error } = await db.from("announcements").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the announcement");
    await audit("announcement.delete", "announcement", data.id);
    return { ok: true };
  });

export const retryEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { requireAdmin } = await import("./admin.server");
    const { db, audit } = await requireAdmin(context);
    const { data: m } = await db.from("email_queue").select("status, to_email").eq("id", data.id).maybeSingle();
    if (!m || m.status !== "failed") return { ok: false as const, error: "Only failed emails can be retried." };
    const { error } = await db.from("email_queue").update({ status: "queued", error_details: null }).eq("id", data.id);
    if (error) throw new Error("Could not queue the email again");
    await audit("email.retry", "email", data.id, { to: m.to_email });
    return { ok: true as const };
  });

export const getAuditLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AuditRow[]> => {
    const { requireAdmin } = await import("./admin.server");
    const { db } = await requireAdmin(context);
    const { data, error } = await db.from("audit_log").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) throw new Error("Could not load the audit log");
    return (data ?? []).map((a) => ({ id: a.id, actor: a.actor_email, action: a.action, targetType: a.target_type, targetId: a.target_id, details: a.details && Object.keys(a.details as object).length ? JSON.stringify(a.details) : "", createdAt: a.created_at }));
  });
