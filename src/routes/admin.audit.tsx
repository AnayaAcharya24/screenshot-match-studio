import { createFileRoute } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { PageTitle, Panel, fmtDate } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/audit")({ component: Audit });

function Audit() {
  const { audit, mode } = useAdmin();
  return (
    <>
      <PageTitle num="A" title="Audit log" intro={mode === "demo" ? "Actions taken in this demo session. Cleared when you leave." : "Every administrative change, newest first. This history can't be edited."} />
      <Panel>
        {!audit ? <p className="text-sm text-muted-foreground">Loading…</p> : audit.length === 0 ? <p className="text-sm text-muted-foreground">No actions recorded yet.</p> : (
          <ul className="divide-y divide-border">
            {audit.map((a) => (
              <li key={a.id} className="grid gap-1 py-2.5 text-sm sm:grid-cols-[170px_minmax(0,1fr)]">
                <span className="font-mono text-xs text-muted-foreground">{fmtDate(a.createdAt)}</span>
                <span className="min-w-0"><span className="eyebrow mr-2 text-[0.62rem] text-primary">{a.action}</span>{a.targetType}{a.targetId ? ` · ${a.targetId}` : ""}
                  <span className="block truncate text-xs text-muted-foreground">by {a.actor ?? "unknown"} {a.details && a.details !== "{}" ? `· ${a.details}` : ""}</span></span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
