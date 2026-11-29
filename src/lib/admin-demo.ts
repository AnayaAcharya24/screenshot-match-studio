import type { AdminData, Person } from "./admin-types";

const p = (o: Partial<Person>): Person => ({ name: null, email: null, phone: null, college: null, degree: null, department: null, year: null, city: null, state: null, ugEligible: null, role: null, ...o });
const D = "2026-11-29T10:00:00.000Z";
const emptyProject = { problem: null, description: null, innovation: null, technology: null, stage: null, demo: null };

/** Illustrative sample records for Demo Mode. Lives only in the browser; never written to the database. */
export function demoData(): AdminData {
  return {
    registrations: [
      { id: "demo-r1", code: "APP-2026-1001", status: "pending", rawStatus: "pending", createdAt: D, category: "Social Impact",
        leader: p({ name: "Sample Student", email: "sample@college.edu", phone: "9876543210", college: "Sample College of Engineering" }), partner: p({}),
        project: { ...emptyProject, title: "CampusCart — a campus marketplace app" }, rulesAccepted: null, rulesAcceptedAt: null, consent: null, consentAt: null },
      { id: "demo-r2", code: "APP-2026-1002", status: "approved", rawStatus: "approved", createdAt: D, category: "Social Impact",
        leader: p({ name: "Rohan Mehta", email: "rohan@college.edu", phone: "9876543210", college: "National Institute of Technology" }), partner: p({}),
        project: { ...emptyProject, title: "MediTrack — medicine reminders for elders" }, rulesAccepted: null, rulesAcceptedAt: null, consent: null, consentAt: null },
      { id: "demo-r3", code: "APP-2026-1003", status: "shortlisted", rawStatus: "shortlisted", createdAt: D, category: "Social Impact",
        leader: p({ name: "Priya Nair", email: "priya@college.edu", phone: "9876543210", college: "Sample College of Engineering", department: "Computer Science", year: "3rd Year", city: "Bengaluru", state: "Karnataka", role: "Team Leader" }),
        partner: p({ name: "Asha Rao", role: "Developer" }),
        project: { title: "AgriSense — crop-price forecasting", stage: "Prototype", description: "A mobile marketplace for verified campus buyers and sellers.",
          problem: "Students struggle to buy and sell used books and notes on campus.", innovation: "Verified college-ID listings with in-campus pickup slots.",
          technology: "Python, Machine Learning", demo: null },
        rulesAccepted: true, rulesAcceptedAt: D, consent: true, consentAt: D },
    ],
    projects: [
      { id: "demo-p3", registrationId: "demo-r3", code: "APP-2026-1003", title: "AgriSense — crop-price forecasting", description: "A mobile marketplace for verified campus buyers and sellers.",
        demoUrl: null, videoUrl: null, status: "pending", submittedAt: D, acknowledged: true, acknowledgedAt: D,
        files: [{ name: "agrisense-deck.pdf", size: 1_240_000, type: "application/pdf", path: null }, { name: "agrisense-screens.zip", size: 3_800_000, type: "application/zip", path: null }] },
      { id: "demo-p2", registrationId: "demo-r2", code: "APP-2026-1002", title: "MediTrack — medicine reminders for elders", description: null,
        demoUrl: null, videoUrl: null, status: "pending", submittedAt: D, acknowledged: true, acknowledgedAt: D, files: [{ name: "meditrack-report.pdf", size: 820_000, type: "application/pdf", path: null }] },
    ],
    judges: [
      { id: "demo-j1", name: "Sample Judge A", email: "judge.a@example.com", affiliation: "Sample Judge — Industry", notes: null },
      { id: "demo-j2", name: "Sample Judge B", email: "judge.b@example.com", affiliation: "Sample Judge — Faculty", notes: null },
    ],
    assignments: [
      { judgeId: "demo-j1", projectId: "demo-p3" }, { judgeId: "demo-j2", projectId: "demo-p3" }, { judgeId: "demo-j1", projectId: "demo-p2" },
    ],
    evaluations: [
      { id: "demo-e1", projectId: "demo-p3", judgeId: "demo-j1", total: 78, comments: "Sample score for demonstration.", updatedAt: D,
        scores: { social_impact: 20, innovation: 12, problem_solving: 12, functional: 11, ui_ux: 8, technical: 8, presentation: 7 } },
    ],
    emails: [
      { id: "demo-m1", kind: "registration_confirmation", to: "sample@college.edu", subject: "APPATHON registration APP-2026-1001", registrationId: "demo-r1", status: "queued", createdAt: D, sentAt: null, error: null },
      { id: "demo-m2", kind: "registration_confirmation", to: "rohan@college.edu", subject: "APPATHON registration APP-2026-1002", registrationId: "demo-r2", status: "sent", createdAt: D, sentAt: D, error: null },
      { id: "demo-m3", kind: "registration_confirmation", to: "priya@college.edu", subject: "APPATHON registration APP-2026-1003", registrationId: "demo-r3", status: "failed", createdAt: D, sentAt: null, error: "Sample error: mailbox unavailable" },
    ],
    announcements: [{ id: "demo-a1", title: "Sample announcement", body: "This is a demo announcement and is not shown on the public site.", pinned: false, published: true, createdAt: D }],
    settings: { venue: "Sample venue (demo)" },
  };
}
