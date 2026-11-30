import { createFileRoute } from "@tanstack/react-router";
import { useAdmin } from "@/components/admin/AdminContext";
import { EmailServiceConfig } from "@/components/admin/EmailServiceConfig";
import { LoadState, PageTitle, Panel, StatusBadge, fmtDate } from "@/components/admin/ui";

export const Route = createFileRoute("/admin/emails")({ component: Emails });

function Emails() {
  const { data, mode, actions } = useAdmin();
  if (!data) return <><PageTitle num="06" title="Emails" /><LoadState /></>;
  const codes = new Map(data.registrations.map((r) => [r.id, r.code]));
  return (
    <>
      <PageTitle num="06" title="Emails" intro={mode === "demo" ? "Sample email records. Nothing is sent from Demo Mode." : "Outgoing messages and their current queue status. Actual email delivery is not enabled."} />
      <EmailServiceConfig />

      <div className="mb-3 mt-8 flex flex-col gap-2 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-[0.62rem] text-primary">Existing outgoing queue</p>
          <h2 className="mt-1 font-display text-3xl">Email queue</h2>
        </div>
        <p className="max-w-xl text-xs leading-5 text-muted-foreground">Delivery is not configured. Retrying only moves a failed message back to Queued; it does not send it.</p>
      </div>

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
                  <td className="px-3 py-2.5">{m.status === "failed" && <button title="Move back to Queued without sending" aria-label={`Retry email to ${m.to}; requeue without sending`} className="text-xs font-medium text-primary hover:underline" onClick={() => actions.retryEmail(m.id)}>Retry</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
