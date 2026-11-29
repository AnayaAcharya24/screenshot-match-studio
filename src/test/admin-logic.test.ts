import { describe, expect, it } from "vitest";
import { filterRegistrations, normStatus, overviewStats, rankProjects, registrationsCsv, toCsv } from "@/lib/admin-logic";
import { demoData } from "@/lib/admin-demo";
import { scoreSchema } from "@/lib/criteria";

const d = demoData();
const full = { social_impact: 25, innovation: 15, problem_solving: 15, functional: 15, ui_ux: 10, technical: 10, presentation: 10 };

describe("admin rules", () => {
  it("treats undecided database statuses as pending", () => { expect(normStatus("registered")).toBe("pending"); expect(normStatus("shortlisted")).toBe("shortlisted"); });
  it("demo counts come from the three sample records", () => expect(overviewStats(d)).toMatchObject({ total: 3, pending: 1, approved: 1, shortlisted: 1, rejected: 0, submissions: 2, awaiting: 1 }));
  it("searches by registration ID and college", () => {
    expect(filterRegistrations(d.registrations, "all", "app-2026-1002").map((r) => r.code)).toEqual(["APP-2026-1002"]);
    expect(filterRegistrations(d.registrations, "pending", "sample college")).toHaveLength(1);
  });
  it("ranks by average total across judges", () => {
    const e = (projectId: string, judgeId: string, s: typeof full) => ({ id: projectId + judgeId, projectId, judgeId, scores: s, total: 0, comments: null, updatedAt: "" });
    const r = rankProjects([e("a", "1", full), e("a", "2", { ...full, social_impact: 15 }), e("b", "1", { ...full, ui_ux: 0 })]);
    expect(r.map((x) => [x.projectId, x.average])).toEqual([["a", 95], ["b", 90]]);
  });
  it("rejects scores above a criterion's maximum", () => expect(scoreSchema.safeParse({ ...full, social_impact: 26 }).success).toBe(false));
  it("full marks total 100", () => expect(scoreSchema.safeParse(full).success).toBe(true));
  it("escapes commas and quotes in CSV", () => expect(toCsv([["a,b", 'say "hi"']])).toBe('"a,b","say ""hi"""'));
  it("labels demo exports", () => expect(registrationsCsv(d.registrations, true).startsWith("DEMO DATA")).toBe(true));
});
