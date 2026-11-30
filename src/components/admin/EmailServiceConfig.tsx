import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import { Info, Panel } from "./ui";

const TEMPLATES = [
  { name: "Registration confirmation", detail: "Team names, project title and Registration ID; recipients remain the two registered team members." },
  { name: "Project submission confirmation", detail: "Project title, Registration ID and the number of uploaded files." },
  { name: "Competition announcements", detail: "Configuration placeholder for organiser-approved announcement content." },
  { name: "Schedule or deadline updates", detail: "Configuration placeholder for important date, time and deadline changes." },
];

export function EmailServiceConfig() {
  return (
    <div className="space-y-6">
      <Panel tab="Delivery setup">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-md border border-border bg-lavender text-primary"><Mail className="size-5" aria-hidden /></span>
            <div>
              <p className="eyebrow text-[0.62rem] text-primary">Email provider · Resend</p>
              <h2 className="mt-1 font-display text-3xl">Email Service Configuration</h2>
            </div>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Integration status">
            <span className="eyebrow rounded-sm border border-border bg-muted px-2 py-1 text-[0.62rem] text-muted-foreground">Not connected</span>
            <span className="eyebrow rounded-sm border border-primary/25 bg-lavender px-2 py-1 text-[0.62rem] text-primary">Ready to configure</span>
          </div>
        </div>

        <p className="mt-5 max-w-3xl text-sm leading-6 text-muted-foreground">
          Resend integration is not configured yet. Add your Resend API key securely when you are ready to enable email delivery.
        </p>

        <dl className="mt-5 grid gap-x-6 gap-y-5 rounded-md border border-border bg-lavender/55 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Provider" value="Resend" />
          <Info label="API key status" value="Not configured" />
          <Info label="Sender name" value="APPATHON" />
          <Info label="Sender email address" value="To be configured" />
          <Info label="Reply-to email address" value="Optional" />
          <Info label="Integration status" value="Not connected" />
        </dl>

        <div className="mt-4 flex gap-3 rounded-md border border-primary/20 bg-card p-4">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div className="text-sm leading-6">
            <p className="font-medium">Secure setup, when you are ready</p>
            <p className="mt-1 text-muted-foreground">To enable email delivery, add RESEND_API_KEY to the project's secure environment secrets and configure the verified sender email address.</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground"><KeyRound className="size-3.5" aria-hidden />There is deliberately no API key field on this page.</p>
          </div>
        </div>
      </Panel>

      <Panel title="Planned email templates" tab="Inactive">
        <p className="mb-4 text-sm text-muted-foreground">These previews prepare future email types. They do not send messages or change the existing confirmation content.</p>
        <div className="grid gap-3 md:grid-cols-2">
          {TEMPLATES.map((template, index) => (
            <article key={template.name} className="rounded-md border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="eyebrow text-[0.62rem] text-primary">0{index + 1}</span>
                <span className="eyebrow text-[0.58rem] text-muted-foreground">Configuration placeholder</span>
              </div>
              <h3 className="mt-2 font-display text-xl">{template.name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{template.detail}</p>
            </article>
          ))}
        </div>
      </Panel>
    </div>
  );
}
