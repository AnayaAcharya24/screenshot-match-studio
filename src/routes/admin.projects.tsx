import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { Info, LoadState, PageTitle, Panel, StatusActions, StatusBadge, fmtDate, fmtDay, fmtSize } from "@/components/admin/ui";
import { normStatus } from "@/lib/admin-logic";
import type { AdminProject, AdminRegistration } from "@/lib/admin-types";

export const Route = createFileRoute("/admin/projects")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => (typeof s["id"] === "string" ? { id: s["id"] } : {}),
  component: Projects,
});

function Projects() {
  const { data } = useAdmin();
  const { id } = Route.useSearch();
  if (!data) return <><PageTitle num="03" title="Projects" /><LoadState /></>;
  const regs = new Map(data.registrations.map((r) => [r.id, r]));
  const open = id ? data.projects.find((p) => p.id === id) : undefined;
  if (id && !open) return <><PageTitle num="03" title="Projects" /><Panel><p className="text-sm">That submission wasn't found. <Link to="/admin/projects" className="text-primary underline">Back to projects</Link></p></Panel></>;
  if (open) return <Detail p={open} r={regs.get(open.registrationId)} />;
  return (
    <>
      <PageTitle num="03" title="Projects" intro={`${data.projects.length} submission(s)`} />
      {data.projects.length === 0 ? <Panel><p className="text-sm text-muted-foreground">No projects submitted yet.</p></Panel> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-lavender text-left"><tr className="eyebrow text-[0.62rem] text-muted-foreground">{["Registration ID", "Project", "Team", "Submitted", "Stage", "Status", "Files"].map((h) => <th key={h} className="px-3 py-2 font-normal">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-border">
              {data.projects.map((p) => {
                const r = regs.get(p.registrationId);
                return (
                  <tr key={p.id} className="hover:bg-lavender/40">
                    <td className="px-3 py-2.5 font-mono text-xs">{p.code}</td>
                    <td className="px-3 py-2.5"><Link to="/admin/projects" search={{ id: p.id }} className="font-medium hover:text-primary hover:underline">{p.title}</Link></td>
                    <td className="px-3 py-2.5 text-xs">{r ? `${r.leader.name}${r.partner.name ? ` & ${r.partner.name}` : ""}` : "—"}<span className="block text-muted-foreground">{r?.leader.college}</span></td>
                    <td className="px-3 py-2.5 text-xs">{fmtDay(p.submittedAt)}</td>
                    <td className="px-3 py-2.5 text-xs">{r?.project.stage ?? "—"}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={normStatus(p.status)} /></td>
                    <td className="px-3 py-2.5 text-xs">{p.files.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Detail({ p, r }: { p: AdminProject; r: AdminRegistration | undefined }) {
  const { actions } = useAdmin();
  return (
    <>
      <Link to="/admin/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />All projects</Link>
      <PageTitle num={p.code} title={p.title} intro={<>Submitted {fmtDate(p.submittedAt)} · <StatusBadge status={normStatus(p.status)} /></>}>
        <StatusActions status={normStatus(p.status)} onSet={(s) => actions.setProjectStatus(p.id, s)} />
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel title="Project">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Info label="Description" value={p.description ?? r?.project.description} /><Info label="Problem statement" value={r?.project.problem} />
            <Info label="Innovation & uniqueness" value={r?.project.innovation} /><Info label="Technology used" value={r?.project.technology} />
            <Info label="Development stage" value={r?.project.stage} />
            <Info label="Demo link" value={(p.demoUrl ?? r?.project.demo) && <a className="break-all text-primary underline" href={(p.demoUrl ?? r?.project.demo)!} target="_blank" rel="noreferrer">{p.demoUrl ?? r?.project.demo}</a>} />
            <Info label="Video link" value={p.videoUrl && <a className="break-all text-primary underline" href={p.videoUrl} target="_blank" rel="noreferrer">{p.videoUrl}</a>} />
            <Info label="Team" value={r && <Link to="/admin/registrations" search={{ id: r.id }} className="text-primary underline">{r.leader.name}{r.partner.name ? ` & ${r.partner.name}` : ""}</Link>} />
          </dl>
        </Panel>
        <div className="space-y-6">
          <Panel title={`Files (${p.files.length})`} tab="Attachments">
            {p.files.length === 0 ? <p className="text-sm text-muted-foreground">No files were uploaded.</p> : (
              <ul className="space-y-2">
                {p.files.map((f, i) => (
                  <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md border border-border p-2">
                    <FileText className="size-4 text-primary" aria-hidden />
                    <span className="min-w-0"><span className="block truncate text-sm">{f.name}</span><span className="text-xs text-muted-foreground">{[f.type, fmtSize(f.size)].filter(Boolean).join(" · ") || "Details unavailable"}</span></span>
                    <button className="text-xs font-medium text-primary hover:underline disabled:text-muted-foreground" disabled={!f.path} onClick={() => actions.openFile(p.id, f.path)}>{f.path ? "Open" : "Unavailable"}</button>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">Files open through a private link that expires after 5 minutes.</p>
          </Panel>
          <Panel title="Timestamps">
            <dl className="space-y-3"><Info label="Submitted" value={fmtDate(p.submittedAt)} /><Info label="Acknowledgement" value={p.acknowledged ? `Accepted · ${fmtDate(p.acknowledgedAt) ?? ""}` : "Not accepted"} /></dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
