import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download, Search } from "lucide-react";
import { useAdmin } from "@/components/admin/AdminContext";
import { Info, LoadState, PageTitle, Panel, StatusActions, StatusBadge, btnGhost, btnPrimary, download, fmtDate, fmtDay, inputSm } from "@/components/admin/ui";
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
  const status = (FILTERS as readonly string[]).includes(search.status ?? "") ? (search.status as RegStatus | "all") : "all";
  const q = search.q ?? "";
  if (!data) return <><PageTitle num="02" title="Registrations" /><LoadState /></>;
  const open = search.id ? data.registrations.find((r) => r.id === search.id) : undefined;
  if (open) return <Detail r={open} hasProject={data.projects.find((p) => p.registrationId === open.id)?.id ?? null} />;
  const list = filterRegistrations(data.registrations, status, q);
  const exportCsv = () => download(mode === "demo" ? "DEMO-appathon-registrations.csv" : `appathon-registrations-${status}.csv`, registrationsCsv(list, mode === "demo"));
  return (
    <>
      <PageTitle num="02" title="Registrations" intro={`${list.length} shown of ${data.registrations.length} total`}>
        <button onClick={exportCsv} disabled={!list.length} className={btnGhost}><Download className="size-4" aria-hidden />{mode === "demo" ? "Export demo CSV" : "Export CSV"}</button>
      </PageTitle>
      <div className="mb-4 grid gap-3 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div role="tablist" aria-label="Status filter" className="flex flex-wrap gap-1">
          {FILTERS.map((f) => (
            <button key={f} role="tab" aria-selected={status === f} onClick={() => navigate({ search: (p) => ({ ...p, status: f }) })}
              className={cn("eyebrow rounded-t-md border border-b-2 px-3 py-1.5 text-[0.66rem]", status === f ? "border-border border-b-primary bg-card text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
              {f} <span className="opacity-60">{f === "all" ? data.registrations.length : data.registrations.filter((r) => r.status === f).length}</span>
            </button>
          ))}
        </div>
        <label className="relative block"><span className="sr-only">Search registrations</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={q} placeholder="Search ID, name, project or college" className={cn(inputSm, "pl-9")} onChange={(e) => navigate({ search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })} />
        </label>
      </div>
      {list.length === 0 ? <Panel><p className="text-sm text-muted-foreground">{data.registrations.length ? "No registrations match these filters." : "No registrations yet."}</p></Panel> : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[960px] text-sm">
            <thead className="bg-lavender text-left"><tr className="eyebrow text-[0.62rem] text-muted-foreground">
              {["Team", "Registration ID", "Project", "Category", "College", "Email", "Mobile", "Registered", "Status", "Actions"].map((h) => <th key={h} className="px-3 py-2 font-normal">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-border">
              {list.map((r) => (
                <tr key={r.id} className="align-top hover:bg-lavender/40">
                  <td className="px-3 py-2.5"><Link to="/admin/registrations" search={{ ...search, id: r.id }} className="font-medium hover:text-primary hover:underline">{r.leader.name}</Link>{r.partner.name && <span className="block text-xs text-muted-foreground">& {r.partner.name}</span>}</td>
                  <td className="px-3 py-2.5 font-mono text-xs">{r.code}</td>
                  <td className="max-w-[220px] px-3 py-2.5">{r.project.title}</td>
                  <td className="px-3 py-2.5 text-xs">{r.category ?? "—"}</td>
                  <td className="max-w-[180px] px-3 py-2.5 text-xs">{r.leader.college ?? "—"}</td>
                  <td className="px-3 py-2.5 text-xs">{r.leader.email ?? "—"}</td>
                  <td className="px-3 py-2.5 text-xs">{r.leader.phone ?? "—"}</td>
                  <td className="px-3 py-2.5 text-xs">{fmtDay(r.createdAt)}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={r.status} /></td>
                  <td className="px-3 py-2.5"><StatusActions status={r.status} onSet={(s) => actions.setRegStatus(r.id, s)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function PersonCard({ title, p }: { title: string; p: Person }) {
  const yn = (b: boolean | null) => (b == null ? null : b ? "Yes — declared UG student" : "No");
  return (
    <Panel title={title}>
      <dl className="grid gap-3 sm:grid-cols-2">
        <Info label="Name" value={p.name} /><Info label="Role" value={p.role} /><Info label="Email" value={p.email} /><Info label="Mobile" value={p.phone} />
        <Info label="College" value={p.college} /><Info label="Degree" value={p.degree} /><Info label="Department" value={p.department} /><Info label="Year" value={p.year} />
        <Info label="City" value={p.city} /><Info label="State" value={p.state} /><Info label="UG eligibility" value={yn(p.ugEligible)} />
      </dl>
    </Panel>
  );
}

function Detail({ r, hasProject }: { r: AdminRegistration; hasProject: string | null }) {
  const { actions } = useAdmin();
  const search = Route.useSearch();
  const yes = (b: boolean | null, at: string | null) => (b == null ? null : b ? `Accepted${at ? ` · ${fmtDate(at)}` : ""}` : "Not accepted");
  return (
    <>
      <Link to="/admin/registrations" search={{ ...search, id: undefined }} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden />All registrations</Link>
      <PageTitle num={r.code} title={r.project.title} intro={<>Registered {fmtDate(r.createdAt)} · <StatusBadge status={r.status} /></>}>
        <StatusActions status={r.status} onSet={(s) => actions.setRegStatus(r.id, s)} />
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <PersonCard title="Team leader" p={r.leader} />
        <PersonCard title="Team partner" p={r.partner} />
        <Panel title="Project idea" className="lg:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Info label="Category / theme" value={r.category} /><Info label="Development stage" value={r.project.stage} />
            <Info label="Problem statement" value={r.project.problem} /><Info label="Description" value={r.project.description} />
            <Info label="Innovation & uniqueness" value={r.project.innovation} /><Info label="Technology" value={r.project.technology} />
            <Info label="Demo link" value={r.project.demo && <a className="text-primary underline" href={r.project.demo} target="_blank" rel="noreferrer">{r.project.demo}</a>} />
            <Info label="Project submission" value={hasProject ? <Link to="/admin/projects" search={{ id: hasProject }} className="text-primary underline">View submitted project</Link> : "Not submitted yet"} />
          </dl>
        </Panel>
        <Panel title="Declarations & timestamps" className="lg:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-3">
            <Info label="Rules acknowledgement" value={yes(r.rulesAccepted, r.rulesAcceptedAt)} /><Info label="Consent" value={yes(r.consent, r.consentAt)} /><Info label="Registered at" value={fmtDate(r.createdAt)} />
          </dl>
        </Panel>
      </div>
      <div className="mt-6"><button className={btnPrimary} onClick={() => window.print()}>Print this record</button></div>
    </>
  );
}
