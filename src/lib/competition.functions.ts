import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { fileMetaSchema, fileProblem, MAX_FILES, registrationSchema, submissionSchema, verifySchema } from "./registration";

export const registerTeam = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => registrationSchema.parse(d))
  .handler(async ({ data }) => {
    const { createRegistration } = await import("./competition.server");
    return createRegistration(data);
  });

export const verifyTeam = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => verifySchema.parse(d))
  .handler(async ({ data }) => {
    const { findTeam } = await import("./competition.server");
    const team = await findTeam(data.code, data.email);
    if (!team) return { ok: false as const, error: "We couldn't find a registration with that ID and email. Check both and try again." };
    if (team.alreadySubmitted) return { ok: false as const, error: "This team has already submitted a project. Only one submission is allowed per team." };
    return { ok: true as const, code: team.code, title: team.title, leaderName: team.leaderName, partnerName: team.partnerName };
  });

const prepareSchema = verifySchema.extend({ files: z.array(fileMetaSchema).max(MAX_FILES) });

export const prepareUploads = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => prepareSchema.parse(d))
  .handler(async ({ data }) => {
    for (const f of data.files) {
      const p = fileProblem(f.name, f.size);
      if (p) return { ok: false as const, error: p };
    }
    const { findTeam } = await import("./competition.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const team = await findTeam(data.code, data.email);
    if (!team || team.alreadySubmitted) return { ok: false as const, error: "Verification failed. Please verify your registration again." };
    const uploads: { name: string; path: string; token: string }[] = [];
    for (const f of data.files) {
      const safe = f.name.replace(/[^\w.\-]+/g, "_").slice(-100);
      const path = `${team.id}/${crypto.randomUUID()}-${safe}`;
      const { data: s, error } = await supabaseAdmin.storage.from("project-files").createSignedUploadUrl(path);
      if (error || !s) {
        console.error("signed upload failed", error);
        return { ok: false as const, error: "Uploads are unavailable right now. Please try again." };
      }
      uploads.push({ name: f.name, path, token: s.token });
    }
    return { ok: true as const, uploads };
  });

const submitSchema = verifySchema.extend({
  project: submissionSchema,
  files: z.array(fileMetaSchema.extend({ path: z.string().min(1).max(400) })).max(MAX_FILES),
});

export const submitProject = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => submitSchema.parse(d))
  .handler(async ({ data }) => {
    const { findTeam } = await import("./competition.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const team = await findTeam(data.code, data.email);
    if (!team) return { ok: false as const, error: "Verification failed. Please verify your registration again." };
    if (team.alreadySubmitted) return { ok: false as const, error: "This team has already submitted a project." };

    if (data.files.length) {
      const { data: listed, error } = await supabaseAdmin.storage.from("project-files").list(team.id, { limit: 100 });
      if (error) return { ok: false as const, error: "We couldn't confirm your uploaded files. Please try again." };
      const names = new Set((listed ?? []).map((o) => `${team.id}/${o.name}`));
      for (const f of data.files) {
        if (!f.path.startsWith(`${team.id}/`) || !names.has(f.path))
          return { ok: false as const, error: `${f.name} did not finish uploading. Please upload it again.` };
      }
    }

    const { error } = await supabaseAdmin.from("projects").insert({
      registration_id: team.id,
      title: data.project.title,
      description: data.project.description,
      demo_url: data.project.demo || null,
      video_url: data.project.video || null,
      files: data.files,
    });
    if (error) {
      if (error.code === "23505") return { ok: false as const, error: "This team has already submitted a project." };
      console.error("project insert failed", error);
      return { ok: false as const, error: "Your submission could not be saved. Please try again." };
    }
    const { error: qErr } = await supabaseAdmin.from("email_queue").insert({
      kind: "submission_confirmation",
      to_email: data.email,
      subject: `APPATHON submission received — ${team.code}`,
      body: `Your project "${data.project.title}" was received for registration ${team.code} with ${data.files.length} file(s).`,
      registration_id: team.id,
    });
    if (qErr) console.error("email queue insert failed", qErr);
    return { ok: true as const, code: team.code, title: data.project.title, fileCount: data.files.length };
  });
