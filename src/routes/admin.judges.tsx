import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { LoadState, PageTitle, Panel, btnGhost, btnPrimary, inputSm } from "@/components/admin/ui";
import { CRITERIA, MAX_TOTAL, scoreSchema, totalScore, type CriterionKey } from "@/lib/criteria";
import { rankProjects } from "@/lib/admin-logic";
import type { Judge } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/judges")({ component: Judges });

function Judges() {
  const { data, mode } = useAdmin();
  if (!data) return <><PageTitle num="04" title="Judges & Scores" /><LoadState /></>;
  return (
    <>
      <PageTitle num="04" title="Judges & Scores" intro={`Seven criteria from the Rulebook, out of ${MAX_TOTAL} marks.${mode === "demo" ? " Judges and scores here are sample data." : ""}`} />
      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <JudgeList />
        <div className="space-y-6"><AssignAndScore /><Rankings /></div>
      </div>
    </>
  );
}

const blank = { name: "", email: "", affiliation: "", notes: "" };
function JudgeList() {
  const { data, actions, mode } = useAdmin();
  const [edit, setEdit] = useState<(typeof blank & { id?: string }) | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!edit || !edit.name.trim()) return;
    await actions.saveJudge({ ...(edit.id ? { id: edit.id } : {}), name: edit.name.trim(), email: edit.email.trim() || null, affiliation: edit.affiliation.trim() || null, notes: edit.notes.trim() || null });
    setEdit(null);
  };
  const judges = data!.judges;
  return (
    <Panel title="Judges" tab={mode === "demo" ? "Sample data" : "Panel"}>
      {judges.length === 0 && <p className="mb-3 text-sm text-muted-foreground">No judges added yet.</p>}
      <ul className="space-y-2">
        {judges.map((j) => (
          <li key={j.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-md border border-border p-2.5">
            <span className="min-w-0"><span className="block truncate text-sm font-medium">{j.name}</span><span className="block truncate text-xs text-muted-foreground">{[j.affiliation, j.email].filter(Boolean).join(" · ") || "No details"}</span></span>
            <span className="flex gap-1">
              <button className="text-xs text-primary hover:underline" onClick={() => setEdit({ id: j.id, name: j.name, email: j.email ?? "", affiliation: j.affiliation ?? "", notes: j.notes ?? "" })}>Edit</button>
              <button className="text-xs text-destructive hover:underline" onClick={() => actions.deleteJudge(j.id)}>Remove</button>
            </span>
          </li>
        ))}
      </ul>
      {edit ? (
        <form onSubmit={submit} className="mt-4 space-y-2 rounded-md border border-dashed border-primary/40 bg-lavender/50 p-3">
          <p className="eyebrow text-[0.62rem] text-primary">{edit.id ? "Edit judge" : "New judge"}</p>
          {(["name", "email", "affiliation", "notes"] as const).map((k) => (
            <div key={k}><label htmlFor={`j-${k}`} className="mb-0.5 block text-xs font-medium capitalize">{k}{k === "name" && " *"}</label>
              <input id={`j-${k}`} type={k === "email" ? "email" : "text"} required={k === "name"} className={inputSm} value={edit[k]} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} /></div>
          ))}
          <div className="flex gap-2 pt-1"><button type="submit" className={btnPrimary}>Save judge</button><button type="button" className={btnGhost} onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      ) : <button className={cn(btnGhost, "mt-4 w-full")} onClick={() => setEdit({ ...blank })}>+ Add judge</button>}
    </Panel>
  );
}

type Marks = Record<CriterionKey, string>;
const emptyMarks = () => Object.fromEntries(CRITERIA.map((c) => [c.key, ""])) as Marks;

function AssignAndScore() {
  const { data, actions } = useAdmin();
  const d = data!;
  const [projectId, setProjectId] = useState(d.projects[0]?.id ?? "");
  const [judgeId, setJudgeId] = useState("");
  const [marks, setMarks] = useState<Marks>(emptyMarks);
  const [comments, setComments] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const project = d.projects.find((p) => p.id === projectId);
  const assigned = new Set(d.assignments.filter((a) => a.projectId === projectId).map((a) => a.judgeId));
  const existing = d.evaluations.find((e) => e.projectId === projectId && e.judgeId === judgeId);

  useEffect(() => {
    setMarks(existing ? (Object.fromEntries(CRITERIA.map((c) => [c.key, String(existing.scores[c.key])])) as Marks) : emptyMarks());
    setComments(existing?.comments ?? ""); setErr(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, judgeId, existing?.id, existing?.updatedAt]);

  if (!d.projects.length) return <Panel title="Assign & score"><p className="text-sm text-muted-foreground">Scoring opens once projects have been submitted.</p></Panel>;
  const nums = Object.fromEntries(CRITERIA.map((c) => [c.key, marks[c.key] === "" ? NaN : Number(marks[c.key])])) as Record<CriterionKey, number>;
  const running = totalScore(Object.fromEntries(CRITERIA.map((c) => [c.key, Number.isFinite(nums[c.key]) ? nums[c.key] : 0])) as Record<CriterionKey, number>);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = scoreSchema.safeParse({ ...nums, comments });
    if (!parsed.success) { setErr("Every criterion needs a whole number between 0 and its maximum."); return; }
    setErr(null);
    await actions.saveEvaluation(projectId, judgeId, parsed.data);
  };

  return (
    <Panel title="Assign judges & enter scores">
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="sc-project" className="mb-1 block text-xs font-medium">Project</label>
          <select id="sc-project" className={inputSm} value={projectId} onChange={(e) => { setProjectId(e.target.value); setJudgeId(""); }}>
            {d.projects.map((p) => <option key={p.id} value={p.id}>{p.code} — {p.title}</option>)}
          </select></div>
        <div><p className="mb-1 text-xs font-medium">Assigned judges</p>
          {d.judges.length === 0 ? <p className="text-xs text-muted-foreground">Add a judge first.</p> : (
            <div className="flex flex-wrap gap-2">{d.judges.map((j) => (
              <label key={j.id} className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs">
                <input type="checkbox" checked={assigned.has(j.id)} onChange={(e) => actions.setAssignment(j.id, projectId, e.target.checked)} />{j.name}
              </label>))}</div>)}
        </div>
      </div>
      {project && (
        <div className="mt-4 rounded-md border border-border">
          <p className="eyebrow border-b border-border bg-lavender px-3 py-2 text-[0.62rem] text-muted-foreground">Evaluation status</p>
          <ul className="divide-y divide-border text-sm">
            {d.judges.filter((j) => assigned.has(j.id)).map((j) => {
              const ev = d.evaluations.find((e) => e.projectId === projectId && e.judgeId === j.id);
              return <li key={j.id} className="flex items-center justify-between px-3 py-2"><span>{j.name}</span><span className="text-xs">{ev ? <strong>{ev.total}/{MAX_TOTAL}</strong> : <span className="text-muted-foreground">Not scored</span>} <button className="ml-2 text-primary hover:underline" onClick={() => setJudgeId(j.id)}>{ev ? "Edit" : "Score"}</button></span></li>;
            })}
            {assigned.size === 0 && <li className="px-3 py-2 text-xs text-muted-foreground">No judges assigned to this project yet.</li>}
          </ul>
        </div>
      )}
      {judgeId && assigned.has(judgeId) && (
        <form onSubmit={save} className="mt-4 space-y-3 rounded-md border border-dashed border-primary/40 p-3">
          <p className="eyebrow text-[0.62rem] text-primary">Scoring as {d.judges.find((j) => j.id === judgeId)?.name}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {CRITERIA.map((c) => (
              <div key={c.key} className="grid grid-cols-[minmax(0,1fr)_80px] items-center gap-2">
                <label htmlFor={`m-${c.key}`} className="text-xs">{c.title} <span className="text-muted-foreground">/ {c.max}</span></label>
                <input id={`m-${c.key}`} type="number" inputMode="numeric" min={0} max={c.max} step={1} required className={inputSm} value={marks[c.key]}
                  aria-invalid={marks[c.key] !== "" && (!Number.isInteger(nums[c.key]) || nums[c.key] < 0 || nums[c.key] > c.max)}
                  onChange={(e) => setMarks({ ...marks, [c.key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div><label htmlFor="m-comments" className="mb-1 block text-xs font-medium">Comments</label><textarea id="m-comments" rows={2} className={inputSm} value={comments} onChange={(e) => setComments(e.target.value)} /></div>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          <div className="flex items-center justify-between"><p className="font-display text-2xl">{running} <span className="text-base text-muted-foreground">/ {MAX_TOTAL}</span></p><button type="submit" className={btnPrimary}>Save scores</button></div>
        </form>
      )}
    </Panel>
  );
}

function Rankings() {
  const { data } = useAdmin();
  const d = data!;
  const ranks = rankProjects(d.evaluations);
  const judgeName = (id: string) => d.judges.find((j: Judge) => j.id === id)?.name ?? "Unknown judge";
  return (
    <Panel title="Consolidated scores & ranking">
      {ranks.length === 0 ? <p className="text-sm text-muted-foreground">No scores saved yet.</p> : (
        <ol className="space-y-3">
          {ranks.map((r, i) => {
            const p = d.projects.find((x) => x.id === r.projectId);
            return (
              <li key={r.projectId} className="rounded-md border border-border p-3">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="font-display text-3xl text-primary">{i + 1}</span>
                  <span className="min-w-0"><span className="block truncate font-medium">{p?.title ?? "Removed project"}</span><span className="eyebrow text-[0.62rem] text-muted-foreground">{p?.code} · {r.judges} judge(s)</span></span>
                  <span className="text-right"><span className="font-display text-2xl">{r.average}</span><span className="block text-xs text-muted-foreground">avg / {MAX_TOTAL}</span></span>
                </div>
                <details className="mt-2 text-xs"><summary className="cursor-pointer text-primary">Individual evaluations</summary>
                  <table className="mt-2 w-full"><thead><tr className="text-left text-muted-foreground"><th className="py-1 font-normal">Judge</th>{CRITERIA.map((c) => <th key={c.key} className="py-1 font-normal" title={c.title}>{c.title.split(" ")[0]}</th>)}<th className="py-1 font-normal">Total</th></tr></thead>
                    <tbody>{d.evaluations.filter((e) => e.projectId === r.projectId).map((e) => (
                      <tr key={e.id} className="border-t border-border"><td className="py-1">{judgeName(e.judgeId)}</td>{CRITERIA.map((c) => <td key={c.key} className="py-1">{e.scores[c.key]}</td>)}<td className="py-1 font-semibold">{e.total}</td></tr>
                    ))}</tbody></table>
                </details>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
