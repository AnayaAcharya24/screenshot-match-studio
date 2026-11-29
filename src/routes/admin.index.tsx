import { createFileRoute, Link } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { LoadState, PageTitle, Panel, StatusBadge, fmtDay } from "@/components/admin/ui";
import { overviewStats } from "@/lib/admin-logic";

export const Route = createFileRoute("/admin/")({ component: Overview });

function Overview() {
  const { data, mode } = useAdmin();
  if (!data) return <><PageTitle num="01" title="Overview" /><LoadState /></>;
  const s = overviewStats(data);
  const cards = [
    { label: "Total registrations", v: s.total, to: "all" }, { label: "Pending", v: s.pending, to: "pending" }, { label: "Approved", v: s.approved, to: "approved" },
    { label: "Rejected", v: s.rejected, to: "rejected" }, { label: "Shortlisted", v: s.shortlisted, to: "shortlisted" },
  ] as const;
  const regCode = new Map(data.registrations.map((r) => [r.id, r]));
  return (
    <>
      <PageTitle num="01" title="Overview" intro={mode === "demo" ? "Counts below come from the sample dataset only." : "Counts below come from the live registration and submission records."} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-7">
        {cards.map((c) => (
          <Link key={c.label} to="/admin/registrations" search={{ status: c.to }} className="rounded-lg border border-border bg-card p-4 transition-shadow hover:shadow-[var(--shadow-soft)]">
            <p className="eyebrow text-[0.62rem] text-muted-foreground">{c.label}</p>
            <p className="mt-2 font-display text-4xl">{c.v}</p>
          </Link>
        ))}
        <Link to="/admin/projects" className="rounded-lg border border-border bg-ink p-4 text-ink-foreground"><p className="eyebrow text-[0.62rem] text-purple-soft">Project submissions</p><p className="mt-2 font-display text-4xl">{s.submissions}</p></Link>
        <Link to="/admin/judges" className="rounded-lg border border-border bg-card p-4"><p className="eyebrow text-[0.62rem] text-muted-foreground">Awaiting evaluation</p><p className="mt-2 font-display text-4xl">{s.awaiting}</p></Link>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Recent registrations" tab="Index">
          {data.registrations.length === 0 ? <p className="text-sm text-muted-foreground">No registrations yet.</p> : (
            <ul className="divide-y divide-border">
              {data.registrations.slice(0, 6).map((r) => (
                <li key={r.id}><Link to="/admin/registrations" search={{ id: r.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:text-primary">
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{r.project.title}</span><span className="eyebrow text-[0.62rem] text-muted-foreground">{r.code} · {r.leader.name} · {fmtDay(r.createdAt)}</span></span>
                  <StatusBadge status={r.status} />
                </Link></li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Recent project submissions" tab="Folder">
          {data.projects.length === 0 ? <p className="text-sm text-muted-foreground">No projects submitted yet.</p> : (
            <ul className="divide-y divide-border">
              {data.projects.slice(0, 6).map((p) => (
                <li key={p.id}><Link to="/admin/projects" search={{ id: p.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 hover:text-primary">
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{p.title}</span><span className="eyebrow text-[0.62rem] text-muted-foreground">{p.code} · {regCode.get(p.registrationId)?.leader.name ?? "—"} · {p.files.length} file(s)</span></span>
                  <span className="text-xs text-muted-foreground">{fmtDay(p.submittedAt)}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
