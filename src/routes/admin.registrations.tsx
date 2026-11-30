import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Download, Search } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { Info, LoadState, PageTitle, Panel, StatusActions, StatusBadge, btnGhost, download, fmtDate, fmtDay, inputSm } from "@/components/admin/ui";
import { filterRegistrations, registrationsCsv } from "@/lib/admin-logic";
import { REG_STATUSES, type AdminRegistration, type Person, type RegStatus } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

type S = { status?: string | undefined; q?: string | undefined; id?: string | undefined };
export const Route = createFileRoute("/admin/registrations")({
  validateSearch: (s: Record<string, unknown>): S => ({
    ...(typeof s["status"] === "string" ? { status: s["status"] } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["id"] === "string" ? { id: s["id"] } : {}),
  }),
  component: Registrations,
});

const FILTERS = ["all", ...REG_STATUSES] as const;

function Registrations() {
  const { data, mode, actions } = useAdmin();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const status = (FILTERS as readonly string[]).includes(search.status ?? "") ? (search.status as RegStatus | "all") : "all";
  const q = search.q ?? "";
  if (!data) return <><PageTitle num="02" title="Registrations" /><LoadState /></>;
  const list = filterRegistrations(data.registrations, status, q);
  const exportCsv = () => download(mode === "demo" ? "DEMO-appathon-registrations.csv" : `appathon-registrations-${status}.csv`, registrationsCsv(list, mode === "demo"));
  const toggle = (id: string) => navigate({
    search: (previous) => ({ ...previous, id: search.id === id ? undefined : id }),
    replace: true,
    resetScroll: false,
  });
  const setStatus = async (id: string, next: RegStatus) => {
    if (pendingId) return;
    setPendingId(id);
    try { await actions.setRegStatus(id, next); } finally { setPendingId(null); }
  };
  return (
    <>
      <PageTitle num="02" title="Registrations" intro={`${list.length} shown of ${data.registrations.length} total`}>
        <button onClick={exportCsv} disabled={!list.length} className={btnGhost}><Download className="size-4" aria-hidden />Export CSV</button>
      </PageTitle>
      <div className="mb-4 grid gap-3 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div role="tablist" aria-label="Status filter" className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={status === f} onClick={() => navigate({ search: (p) => ({ ...p, status: f }), resetScroll: false })}
              className={cn("eyebrow rounded-t-md border border-b-2 px-3 py-1.5 text-[0.66rem]", status === f ? "border-border border-b-primary bg-card text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
              {f} <span className="opacity-60">{f === "all" ? data.registrations.length : data.registrations.filter((r) => r.status === f).length}</span>
            </button>
          ))}
        </div>
        <label className="relative block"><span className="sr-only">Search registrations</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={q} placeholder="Search ID, name, project or college" className={cn(inputSm, "pl-9")} onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true, resetScroll: false })} />
        </label>
      </div>
      {list.length === 0 ? <Panel><p className="text-sm text-muted-foreground">{data.registrations.length ? "No registrations match these filters." : "No registrations yet."}</p></Panel> : (
        <div className="space-y-4">
          {list.map((r) => (
            <RegistrationCard
              key={r.id}
              r={r}
              expanded={search.id === r.id}
              busy={pendingId === r.id}
              hasProject={data.projects.find((p) => p.registrationId === r.id)?.id ?? null}
              onToggle={() => toggle(r.id)}
              onSet={(next) => setStatus(r.id, next)}
            />
          ))}
        </div>
      )}
    </>
  );
}

function SummaryField({ label, value, className }: { label: string; value: string | null; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="eyebrow text-[0.6rem] text-muted-foreground">{label}</p>
      <p className={cn("mt-1 break-words text-sm", !value && "italic text-muted-foreground")}>{value || "Not provided"}</p>
    </div>
  );
}

function RegistrationCard({ r, expanded, busy, hasProject, onToggle, onSet }: {
  r: AdminRegistration;
  expanded: boolean;
  busy: boolean;
  hasProject: string | null;
  onToggle: () => void;
  onSet: (status: RegStatus) => Promise<void>;
}) {
  const detailsId = `registration-details-${r.id}`;
  return (
    <article className="overflow-hidden rounded-lg border border-border bg-card shadow-[var(--shadow-soft)]">
      <div className="flex min-w-0 flex-col lg:flex-row lg:items-stretch">
        <button type="button" aria-expanded={expanded} aria-controls={detailsId} onClick={onToggle} className="min-w-0 flex-1 p-4 text-left transition-colors hover:bg-lavender/40 sm:p-5">
          <span className="mb-4 flex items-start justify-between gap-3">
            <span className="min-w-0">
              <span className="block break-words font-display text-2xl">{r.leader.name ?? "Not provided"}</span>
              {r.partner.name && <span className="mt-0.5 block text-xs text-muted-foreground">with {r.partner.name}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-2"><StatusBadge status={r.status} /><ChevronDown className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")} aria-hidden /></span>
          </span>
          <span className="grid gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryField label="Registration ID" value={r.code} />
            <SummaryField label="Project" value={r.project.title} />
            <SummaryField label="Category" value={r.category} />
            <SummaryField label="College" value={r.leader.college} />
            <SummaryField label="Email" value={r.leader.email} />
            <SummaryField label="Mobile" value={r.leader.phone} />
            <SummaryField label="Registered" value={fmtDay(r.createdAt)} />
          </span>
          <span className="mt-4 block text-xs font-medium text-primary">{expanded ? "Collapse registration details" : "View complete registration details"}</span>
        </button>
        <div className="flex shrink-0 flex-col justify-center gap-3 border-t border-border bg-lavender/30 p-4 lg:w-[190px] lg:border-l lg:border-t-0">
          <p className="eyebrow text-[0.6rem] text-muted-foreground">Registration decision</p>
          <StatusActions status={r.status} busy={busy} onSet={onSet} />
        </div>
      </div>
      {expanded && <div id={detailsId} className="border-t border-border bg-lavender/20 p-4 sm:p-5"><ExpandedDetails r={r} hasProject={hasProject} /></div>}
    </article>
  );
}

function PersonCard({ title, p }: { title: string; p: Person }) {
  const yn = (b: boolean | null) => (b == null ? null : b ? "Yes — declared UG student" : "No");
  return (
    <Panel title={title} className="shadow-none">
      <dl className="grid gap-3 sm:grid-cols-2">
        <Info label="Name" value={p.name} /><Info label="Role" value={p.role} /><Info label="Email" value={p.email} /><Info label="Mobile" value={p.phone} />
        <Info label="College" value={p.college} /><Info label="Degree" value={p.degree} /><Info label="Department" value={p.department} /><Info label="Year" value={p.year} />
        <Info label="City" value={p.city} /><Info label="State" value={p.state} /><Info label="UG eligibility" value={yn(p.ugEligible)} />
      </dl>
    </Panel>
  );
}

function ExpandedDetails({ r, hasProject }: { r: AdminRegistration; hasProject: string | null }) {
  const yes = (b: boolean | null, at: string | null) => (b == null ? null : b ? `Accepted${at ? ` · ${fmtDate(at)}` : ""}` : "Not accepted");
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <PersonCard title="Team leader" p={r.leader} />
      <PersonCard title="Team partner" p={r.partner} />
      <Panel title="Project information" className="shadow-none lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Info label="Project title" value={r.project.title} /><Info label="Category / theme" value={r.category} />
          <Info label="Problem statement" value={r.project.problem} /><Info label="Description" value={r.project.description} />
          <Info label="Innovation & uniqueness" value={r.project.innovation} /><Info label="Technology" value={r.project.technology} />
          <Info label="Development stage" value={r.project.stage} />
          <Info label="Project demonstration" value={r.project.demo && <a className="text-primary underline" href={r.project.demo} target="_blank" rel="noreferrer">{r.project.demo}</a>} />
          <Info label="Project submission" value={hasProject ? "Submitted — available in Projects" : "Not submitted yet"} />
        </dl>
      </Panel>
      <Panel title="Registration information" className="shadow-none lg:col-span-2">
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Info label="Registration ID" value={r.code} /><Info label="Registration date and time" value={fmtDate(r.createdAt)} />
          <Info label="Current status" value={<StatusBadge status={r.status} />} />
          <Info label="Team size" value={`${r.partner.name ? 2 : 1} ${r.partner.name ? "members" : "member"}`} />
          <Info label="Rules acknowledgement" value={yes(r.rulesAccepted, r.rulesAcceptedAt)} />
          <Info label="Privacy consent" value={yes(r.consent, r.consentAt)} />
        </dl>
      </Panel>
    </div>
  );
}
