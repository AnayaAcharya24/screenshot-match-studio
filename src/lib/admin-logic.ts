import { CRITERIA, totalScore, type CriterionKey } from "./criteria";
import type { AdminData, AdminRegistration, Evaluation, RegStatus } from "./admin-types";

/** Database statuses map to the four admin statuses; anything not yet decided is Pending. */
export function normStatus(raw: string): RegStatus {
  if (raw === "approved" || raw === "rejected" || raw === "shortlisted") return raw;
  if (raw === "disqualified") return "rejected";
  return "pending";
}

export function overviewStats(d: Pick<AdminData, "registrations" | "projects" | "evaluations">) {
  const c = { total: d.registrations.length, pending: 0, approved: 0, rejected: 0, shortlisted: 0 };
  for (const r of d.registrations) c[r.status]++;
  const evaluated = new Set(d.evaluations.map((e) => e.projectId));
  return { ...c, submissions: d.projects.length, awaiting: d.projects.filter((p) => !evaluated.has(p.id)).length };
}

export function filterRegistrations(list: AdminRegistration[], status: RegStatus | "all", q: string) {
  const s = q.trim().toLowerCase();
  return list.filter((r) => {
    if (status !== "all" && r.status !== status) return false;
    if (!s) return true;
    return [r.code, r.leader.name, r.partner.name, r.project.title, r.leader.college, r.partner.college].some((v) => v?.toLowerCase().includes(s));
  });
}

export type Ranking = { projectId: string; judges: number; average: number; perCriterion: Record<CriterionKey, number> };
/** Average each project's totals across its judges, highest first. Projects with no scores are left out. */
export function rankProjects(evals: Evaluation[]): Ranking[] {
  const by = new Map<string, Evaluation[]>();
  for (const e of evals) by.set(e.projectId, [...(by.get(e.projectId) ?? []), e]);
  const out: Ranking[] = [];
  for (const [projectId, list] of by) {
    const per = {} as Record<CriterionKey, number>;
    for (const c of CRITERIA) per[c.key] = round1(list.reduce((s, e) => s + e.scores[c.key], 0) / list.length);
    out.push({ projectId, judges: list.length, average: round1(list.reduce((s, e) => s + totalScore(e.scores), 0) / list.length), perCriterion: per });
  }
  return out.sort((a, b) => b.average - a.average);
}
const round1 = (n: number) => Math.round(n * 10) / 10;

export function toCsv(rows: (string | number | boolean | null | undefined)[][]): string {
  return rows
    .map((r) => r.map((v) => {
      const s = v == null ? "" : String(v);
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(","))
    .join("\r\n");
}

export function registrationsCsv(list: AdminRegistration[], demo: boolean): string {
  const head = ["Registration ID", "Status", "Team leader", "Team partner", "Project", "Category", "College", "Email", "Mobile", "Registered at"];
  const rows = list.map((r) => [r.code, r.status, r.leader.name, r.partner.name, r.project.title, r.category, r.leader.college, r.leader.email, r.leader.phone, r.createdAt]);
  return toCsv([...(demo ? [["DEMO DATA - sample records only - not real registrations"]] : []), head, ...rows]);
}
