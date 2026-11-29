import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { EXT_MIME, codeSchema, fileExt, fileMetaSchema, fileProblem, finalSubmissionSchema, MAX_FILE_BYTES, MAX_FILES, storedMime } from "./registration";

async function limited(bucket: string, max: number) {
  const { getRequestIP } = await import("@tanstack/react-start/server");
  const { rateLimited } = await import("./competition.server");
  const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
  return rateLimited(`${bucket}:${ip}`, max, 10 * 60 * 1000);
}

const NOT_FOUND = "Registration ID not found. Please check your ID and try again.";

export const lookupRegistration = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => codeSchema.parse(d))
  .handler(async ({ data }) => {
    if (await limited("lookup", 20)) return { ok: false as const, error: "Too many attempts. Please wait a few minutes and try again." };
    const { findTeamByCode } = await import("./competition.server");
    const t = await findTeamByCode(data.code);
    if (!t) return { ok: false as const, error: NOT_FOUND };
    return {
      ok: true as const,
      team: { code: t.code, leaderName: t.leaderName, partnerName: t.partnerName, college: t.college, partnerCollege: t.partnerCollege, title: t.title },
      submitted: t.submittedAt ? { at: t.submittedAt, fileCount: t.fileCount } : null,
    };
  });

export const prepareSubmissionUploads = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => codeSchema.extend({ files: z.array(fileMetaSchema).min(1).max(MAX_FILES) }).parse(d))
  .handler(async ({ data }) => {
    if (await limited("prepare", 15)) return { ok: false as const, error: "Too many attempts. Please wait a few minutes and try again." };
    for (const f of data.files) {
      const p = fileProblem(f.name, f.size, f.type);
      if (p) return { ok: false as const, error: p };
    }
    const { findTeamByCode } = await import("./competition.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const team = await findTeamByCode(data.code);
    if (!team) return { ok: false as const, error: NOT_FOUND };
    if (team.submittedAt) return { ok: false as const, error: "This team has already submitted its final project." };
    const uploads: { name: string; path: string; token: string; contentType: string }[] = [];
    for (const f of data.files) {
      const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-100);
      const path = `${team.id}/${crypto.randomUUID()}-${safe}`;
      const { data: s, error } = await supabaseAdmin.storage.from("project-files").createSignedUploadUrl(path);
      if (error || !s) {
        console.error("signed upload failed", error);
        return { ok: false as const, error: "Uploads are unavailable right now. Please try again." };
      }
      uploads.push({ name: f.name, path, token: s.token, contentType: storedMime(f.name) });
    }
    return { ok: true as const, uploads };
  });

export const finalizeSubmission = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => finalSubmissionSchema.parse(d))
  .handler(async ({ data }) => {
    const { findTeamByCode } = await import("./competition.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const team = await findTeamByCode(data.code);
    if (!team) return { ok: false as const, error: NOT_FOUND };
    if (team.submittedAt) return { ok: false as const, error: "This team has already submitted its final project." };

    const { data: listed, error: lErr } = await supabaseAdmin.storage.from("project-files").list(team.id, { limit: 100 });
    if (lErr) return { ok: false as const, error: "We couldn't confirm your uploaded files. Please try again." };
    const byPath = new Map((listed ?? []).map((o) => [`${team.id}/${o.name}`, o]));
    const files = [];
    for (const f of data.files) {
      const obj = byPath.get(f.path);
      if (!f.path.startsWith(`${team.id}/`) || !obj) return { ok: false as const, error: `${f.name} did not finish uploading. Please upload it again.` };
      const meta = (obj.metadata ?? {}) as { size?: number; mimetype?: string };
      const allowed = EXT_MIME[fileExt(f.name) as keyof typeof EXT_MIME] ?? [];
      if ((meta.size ?? 0) > MAX_FILE_BYTES || (meta.mimetype && !allowed.includes(meta.mimetype)))
        return { ok: false as const, error: `${f.name} is not an accepted file. Please remove it and try again.` };
      files.push({ name: f.name, size: meta.size ?? f.size, type: meta.mimetype ?? f.type, path: f.path });
    }

    const now = new Date().toISOString();
    const { data: row, error } = await supabaseAdmin
      .from("projects")
      .insert({
        registration_id: team.id,
        registration_code: team.code,
        title: team.title,
        description: team.description,
        demo_url: data.demo || null,
        files,
        acknowledged: true,
        acknowledged_at: now,
        submitted_at: now,
      })
      .select("id, submitted_at")
      .single();
    if (error) {
      if (error.code === "23505") return { ok: false as const, error: "This team has already submitted its final project." };
      console.error("project insert failed", error);
      return { ok: false as const, error: "Your submission could not be saved. Please try again." };
    }
    return {
      ok: true as const,
      receipt: { id: row.id, code: team.code, leaderName: team.leaderName, partnerName: team.partnerName, title: team.title, submittedAt: row.submitted_at, fileCount: files.length },
    };
  });
