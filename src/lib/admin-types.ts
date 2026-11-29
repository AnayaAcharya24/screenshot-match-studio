import type { CriterionKey } from "./criteria";

export type RegStatus = "pending" | "approved" | "rejected" | "shortlisted";
export const REG_STATUSES: RegStatus[] = ["pending", "approved", "rejected", "shortlisted"];
export type ProjectStatus = "pending" | "approved" | "rejected" | "shortlisted";

export type Person = {
  name: string | null; email: string | null; phone: string | null; college: string | null; degree: string | null;
  department: string | null; year: string | null; city: string | null; state: string | null; ugEligible: boolean | null; role?: string | null;
};

export type AdminRegistration = {
  id: string; code: string; status: RegStatus; rawStatus: string; createdAt: string; category: string | null;
  leader: Person; partner: Person;
  project: { title: string; problem: string | null; description: string | null; innovation: string | null; technology: string | null; stage: string | null; demo: string | null };
  rulesAccepted: boolean | null; rulesAcceptedAt: string | null; consent: boolean | null; consentAt: string | null;
};

export type ProjectFile = { name: string; size: number | null; type: string | null; path: string | null };
export type AdminProject = {
  id: string; registrationId: string; code: string; title: string; description: string | null; demoUrl: string | null; videoUrl: string | null;
  status: string; submittedAt: string; acknowledged: boolean; acknowledgedAt: string | null; files: ProjectFile[];
};

export type Judge = { id: string; name: string; email: string | null; affiliation: string | null; notes: string | null };
export type Assignment = { judgeId: string; projectId: string };
export type Evaluation = { id: string; projectId: string; judgeId: string; scores: Record<CriterionKey, number>; total: number; comments: string | null; updatedAt: string };
export type EmailRow = { id: string; kind: string; to: string; subject: string; registrationId: string | null; status: string; createdAt: string; sentAt: string | null; error: string | null };
export type Announcement = { id: string; title: string; body: string; pinned: boolean; published: boolean; createdAt: string };
export type AuditRow = { id: string; actor: string | null; action: string; targetType: string; targetId: string | null; details: string; createdAt: string };

export type AdminData = {
  registrations: AdminRegistration[]; projects: AdminProject[]; judges: Judge[]; assignments: Assignment[]; evaluations: Evaluation[];
  emails: EmailRow[]; announcements: Announcement[]; settings: Record<string, string>;
};
