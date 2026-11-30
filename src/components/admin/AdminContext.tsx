import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { demoData } from "@/lib/admin-demo";
import { totalScore, type Scores } from "@/lib/criteria";
import type { AdminData, AuditRow, Judge, RegStatus } from "@/lib/admin-types";
import {
  deleteAnnouncement, deleteJudge, getAdminData, getAuditLog, getProjectFileUrl, retryEmail, saveAnnouncement, saveEvaluation,
  saveJudge, saveSettings, setAssignment, setProjectStatus, setRegistrationStatus,
} from "@/lib/admin-panel.functions";

export type Mode = "live" | "demo";
type AnnouncementInput = { id?: string; title: string; body: string; pinned: boolean; published: boolean };

type Ctx = {
  mode: Mode; setMode: (m: Mode) => void; canLive: boolean; email: string | null;
  data: AdminData | undefined; loading: boolean; error: boolean;
  audit: AuditRow[] | undefined;
  actions: {
    setRegStatus: (id: string, s: RegStatus) => Promise<void>;
    setProjectStatus: (id: string, s: RegStatus) => Promise<void>;
    openFile: (projectId: string, path: string | null) => Promise<void>;
    saveJudge: (j: Omit<Judge, "id"> & { id?: string }) => Promise<void>;
    deleteJudge: (id: string) => Promise<void>;
    setAssignment: (judgeId: string, projectId: string, assigned: boolean) => Promise<void>;
    saveEvaluation: (projectId: string, judgeId: string, s: Scores) => Promise<void>;
    saveSettings: (v: Record<string, string>) => Promise<void>;
    saveAnnouncement: (a: AnnouncementInput) => Promise<void>;
    deleteAnnouncement: (id: string) => Promise<void>;
    retryEmail: (id: string) => Promise<void>;
  };
};
const AdminCtx = createContext<Ctx | null>(null);
export const useAdmin = () => {
  const c = useContext(AdminCtx);
  if (!c) throw new Error("useAdmin outside AdminProvider");
  return c;
};

const LIVE_KEY = ["admin", "data"];
const AUDIT_KEY = ["admin", "audit"];

export function AdminProvider({ canLive, email, children }: { canLive: boolean; email: string | null; children: ReactNode }) {
  const [modeState, setModeState] = useState<Mode>(() => (canLive && sessionStorage.getItem("admin-mode") !== "demo" ? "live" : "demo"));
  const mode: Mode = canLive ? modeState : "demo";
  const setMode = (m: Mode) => { sessionStorage.setItem("admin-mode", m); setModeState(m); };
  const [demo, setDemo] = useState<AdminData>(demoData);
  const [demoAudit, setDemoAudit] = useState<AuditRow[]>([]);
  const qc = useQueryClient();

  const fetchData = useServerFn(getAdminData);
  const fetchAudit = useServerFn(getAuditLog);
  const live = useQuery({ queryKey: LIVE_KEY, queryFn: () => fetchData(), enabled: canLive && mode === "live" });
  const liveAudit = useQuery({ queryKey: AUDIT_KEY, queryFn: () => fetchAudit(), enabled: canLive && mode === "live" });

  const fns = {
    reg: useServerFn(setRegistrationStatus), proj: useServerFn(setProjectStatus), file: useServerFn(getProjectFileUrl),
    judge: useServerFn(saveJudge), delJudge: useServerFn(deleteJudge), asg: useServerFn(setAssignment), evalu: useServerFn(saveEvaluation),
    settings: useServerFn(saveSettings), ann: useServerFn(saveAnnouncement), delAnn: useServerFn(deleteAnnouncement), retry: useServerFn(retryEmail),
  };

  const logDemo = useCallback((action: string, targetType: string, targetId: string | null, details: Record<string, unknown> = {}) => {
    setDemoAudit((a) => [{ id: crypto.randomUUID(), actor: "Demo administrator", action, targetType, targetId, details: JSON.stringify(details), createdAt: new Date().toISOString() }, ...a]);
  }, []);

  const runLive = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      const r = (await fn()) as { ok?: boolean; error?: string } | undefined;
      if (r && r.ok === false) { toast.error(r.error ?? "That didn't work."); return; }
      toast.success(ok);
      await Promise.all([qc.invalidateQueries({ queryKey: LIVE_KEY }), qc.invalidateQueries({ queryKey: AUDIT_KEY }), qc.invalidateQueries({ queryKey: ["settings"] }), qc.invalidateQueries({ queryKey: ["announcements"] })]);
    } catch (e) {
      toast.error(e instanceof Error && e.message !== "Forbidden" ? e.message : "You don't have permission to do that.");
    }
  };
  const demoOk = (msg: string): void => { toast.success(`${msg} (demo only)`); };
  const isDemo = mode === "demo";

  const actions: Ctx["actions"] = {
    setRegStatus: async (id, status) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, registrations: d.registrations.map((r) => (r.id === id ? { ...r, status, rawStatus: status } : r)) }));
        logDemo("registration.status", "registration", demo.registrations.find((r) => r.id === id)?.code ?? id, { to: status });
        return demoOk(`Marked ${status}`);
      }
      await runLive(() => fns.reg({ data: { id, status } }), `Marked ${status}`);
    },
    setProjectStatus: async (id, status) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, status } : p)) }));
        logDemo("project.status", "project", demo.projects.find((p) => p.id === id)?.code ?? id, { to: status });
        return demoOk(`Project marked ${status}`);
      }
      await runLive(() => fns.proj({ data: { id, status } }), `Project marked ${status}`);
    },
    openFile: async (projectId, path) => {
      if (isDemo || !path) { toast.info(isDemo ? "Sample file — there is no real file in Demo Mode." : "This file is unavailable."); return; }
      const win = window.open("", "_blank");
      try {
        const r = await fns.file({ data: { projectId, path } });
        if (!r.ok) { win?.close(); toast.error(r.error); return; }
        if (win) win.location.href = r.url; else window.location.href = r.url;
      } catch { win?.close(); toast.error("This file is unavailable."); }
    },
    saveJudge: async (j) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, judges: j.id ? d.judges.map((x) => (x.id === j.id ? { ...x, ...j, id: x.id } : x)) : [...d.judges, { ...j, id: `demo-j-${crypto.randomUUID()}` }] }));
        logDemo(j.id ? "judge.update" : "judge.create", "judge", j.id ?? null, { name: j.name });
        return demoOk("Judge saved");
      }
      const payload = { name: j.name, email: j.email ?? "", affiliation: j.affiliation ?? "", notes: j.notes ?? "", ...(j.id ? { id: j.id } : {}) };
      await runLive(() => fns.judge({ data: payload }), "Judge saved");
    },
    deleteJudge: async (id) => {
      if (isDemo) {
        if (demo.evaluations.some((e) => e.judgeId === id)) { toast.error("This judge has saved scores, so they can't be removed."); return; }
        setDemo((d) => ({ ...d, judges: d.judges.filter((j) => j.id !== id), assignments: d.assignments.filter((a) => a.judgeId !== id) }));
        logDemo("judge.delete", "judge", id);
        return demoOk("Judge removed");
      }
      await runLive(() => fns.delJudge({ data: { id } }), "Judge removed");
    },
    setAssignment: async (judgeId, projectId, assigned) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, assignments: assigned ? [...d.assignments.filter((a) => !(a.judgeId === judgeId && a.projectId === projectId)), { judgeId, projectId }] : d.assignments.filter((a) => !(a.judgeId === judgeId && a.projectId === projectId)) }));
        logDemo(assigned ? "judge.assign" : "judge.unassign", "project", projectId, { judgeId });
        return demoOk(assigned ? "Judge assigned" : "Judge unassigned");
      }
      await runLive(() => fns.asg({ data: { judgeId, projectId, assigned } }), assigned ? "Judge assigned" : "Judge unassigned");
    },
    saveEvaluation: async (projectId, judgeId, s) => {
      const { comments, ...scores } = s;
      if (isDemo) {
        setDemo((d) => {
          const rest = d.evaluations.filter((e) => !(e.projectId === projectId && e.judgeId === judgeId));
          return { ...d, evaluations: [...rest, { id: crypto.randomUUID(), projectId, judgeId, scores, total: totalScore(scores), comments: comments ?? null, updatedAt: new Date().toISOString() }] };
        });
        logDemo("score.save", "project", projectId, { judgeId, total: totalScore(scores) });
        return demoOk("Scores saved");
      }
      await runLive(() => fns.evalu({ data: { projectId, judgeId, ...s } }), "Scores saved");
    },
    saveSettings: async (values) => {
      if (isDemo) { setDemo((d) => ({ ...d, settings: { ...d.settings, ...values } })); logDemo("content.settings", "site_settings", null, { keys: Object.keys(values) }); return demoOk("Saved"); }
      await runLive(() => fns.settings({ data: { values } }), "Saved — the public site now shows these details");
    },
    saveAnnouncement: async (a) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, announcements: a.id ? d.announcements.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id } : x)) : [{ ...a, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...d.announcements] }));
        logDemo(a.id ? "announcement.update" : "announcement.create", "announcement", a.id ?? null, { title: a.title });
        return demoOk("Announcement saved");
      }
      await runLive(() => fns.ann({ data: a }), "Announcement saved");
    },
    deleteAnnouncement: async (id) => {
      if (isDemo) { setDemo((d) => ({ ...d, announcements: d.announcements.filter((x) => x.id !== id) })); logDemo("announcement.delete", "announcement", id); return demoOk("Announcement deleted"); }
      await runLive(() => fns.delAnn({ data: { id } }), "Announcement deleted");
    },
    retryEmail: async (id) => {
      if (isDemo) {
        setDemo((d) => ({ ...d, emails: d.emails.map((m) => (m.id === id ? { ...m, status: "queued", error: null } : m)) }));
        logDemo("email.retry", "email", id);
        return demoOk("Queued again — no email is sent in Demo Mode");
      }
      await runLive(() => fns.retry({ data: { id } }), "Queued again — delivery is not configured");
    },
  };

  const value: Ctx = useMemo(() => ({
    mode, setMode, canLive, email,
    data: isDemo ? demo : live.data, loading: !isDemo && live.isPending, error: !isDemo && live.isError,
    audit: isDemo ? demoAudit : liveAudit.data,
    actions,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [mode, canLive, email, demo, live.data, live.isPending, live.isError, demoAudit, liveAudit.data]);

  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>;
}
