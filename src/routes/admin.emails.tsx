import { createFileRoute } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { LoadState, PageTitle, Panel, StatusBadge, fmtDate } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/emails")({ component: Emails });

function Emails() {
  const { data, mode, actions } = useAdmin();
  if (!data) return <><PageTitle num="06" title="Emails" /><LoadState /></>;
  const codes = new Map(data.registrations.map((r) => [r.id, r.code]));
  return (
    <>
      <PageTitle num="06" title="Emails" intro={mode === "demo" ? "Sample email records. Nothing is sent from Demo Mode." : "Confirmation emails waiting in the outgoing queue, with their current status."} />
      {data.emails.length === 0 ? <Panel><p className="text-sm text-muted-foreground">No emails have been queued yet.</p></Panel> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-lavender text-left"><tr className="eyebrow text-[0.62rem] text-muted-foreground">{["Recipient", "Subject", "Type", "Registration ID", "Status", "Created", "Sent", "Error", ""].map((h) => <th key={h} className="px-3 py-2 font-normal">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-border">
              {data.emails.map((m) => (
                <tr key={m.id} className="align-top">
                  <td className="px-3 py-2.5 text-xs">{m.to}{mode === "demo" && <span className="eyebrow block text-[0.58rem] text-amber-700">demo record</span>}</td>
                  <td className="max-w-[240px] px-3 py-2.5">{m.subject}</td>
                  <td className="px-3 py-2.5 text-xs">{m.kind.replace(/_/g, " ")}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">{(m.registrationId && codes.get(m.registrationId)) ?? "—"}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={m.status} /></td>
                  <td className="px-3 py-2.5 text-xs">{fmtDate(m.createdAt)}</td>
                  <td className="px-3 py-2.5 text-xs">{fmtDate(m.sentAt) ?? "—"}</td>
                  <td className="max-w-[200px] px-3 py-2.5 text-xs text-destructive">{m.error ?? ""}</td>
                  <td className="px-3 py-2.5">{m.status === "failed" && <button className="text-xs font-medium text-primary hover:underline" onClick={() => actions.retryEmail(m.id)}>Retry</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
