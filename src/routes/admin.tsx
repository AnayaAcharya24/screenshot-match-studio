import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { LayoutDashboard, Users, FolderOpen, Gavel, CalendarDays, Mail, LogOut, ScrollText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { adminWhoAmI } from "@/lib/admin-panel.functions";
import { AdminProvider, useAdmin } from "@/components/admin/AdminContext";
import { btnGhost, btnPrimary, inputSm } from "@/components/admin/ui";
import { Wordmark } from "@/components/site/Wordmark";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD, isDemoAdminCredentials, isDemoAdminEmail } from "@/lib/admin-access";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin Panel — Appathon" }, { name: "robots", content: "noindex" }] }),
  component: AdminRoot,
});

function useSessionEmail() {
  const [state, setState] = useState<{ ready: boolean; email: string | null; userId: string | null }>({ ready: false, email: null, userId: null });
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setState({ ready: true, email: data.user?.email ?? null, userId: data.user?.id ?? null }));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setState({ ready: true, email: s?.user.email ?? null, userId: s?.user.id ?? null }));
    return () => data.subscription.unsubscribe();
  }, []);
  return state;
}

function AdminRoot() {
  const session = useSessionEmail();
  const who = useServerFn(adminWhoAmI);
  const role = useQuery({ queryKey: ["admin", "whoami", session.userId], queryFn: () => who(), enabled: !!session.userId, retry: false });
  const [demoOnly, setDemoOnly] = useState(false);

  if (!session.ready || (session.userId && role.isPending)) return <Shell0><p className="text-sm text-muted-foreground">Checking access…</p></Shell0>;
  const isAdmin = !!session.userId && !!role.data?.isAdmin;
  if (!isAdmin && !demoOnly) return <Gate signedInAs={session.userId ? session.email : null} onDemo={() => setDemoOnly(true)} />;
  return (
    <AdminProvider canLive={isAdmin} email={session.email}>
      <AdminShell onExitDemo={() => setDemoOnly(false)} />
    </AdminProvider>
  );
}

function Shell0({ children }: { children: React.ReactNode }) {
  return <div className="desk-surface grid min-h-screen place-items-center p-5"><div className="paper-grain w-full max-w-md rounded-lg border border-paper-edge p-8 shadow-[var(--shadow-page)]">{children}</div></div>;
}

function Gate({ signedInAs, onDemo }: { signedInAs: string | null; onDemo: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    // Reserved evaluation credentials never call the live authentication service.
    if (isDemoAdminEmail(email)) {
      setBusy(false);
      if (isDemoAdminCredentials(email, password)) onDemo();
      else setErr("Those demo credentials didn't match. Use the evaluation details shown below.");
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setErr("That email and password didn't match an account.");
  };
  return (
    <Shell0>
      <Wordmark />
      <p className="eyebrow mt-6 text-primary">Organiser's desk</p>
      <h1 className="mt-1 font-display text-4xl">Admin Portal</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Password-protected. This demo login is for evaluation only — in production, admin sign-in uses Lovable Cloud Auth with role-based access.</p>
      {signedInAs ? (
        <div className="mt-5 space-y-4 text-sm">
          <p>You're signed in as <strong>{signedInAs}</strong>, but this account doesn't have administrator access.</p>
          <p className="text-muted-foreground">Live Mode requires an authorised administrator account with the admin role.</p>
          <button className={btnGhost} onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <div><label htmlFor="ad-email" className="mb-1 block text-sm font-medium">Email</label><input id="ad-email" type="email" required autoComplete="username" className={inputSm} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div><label htmlFor="ad-pass" className="mb-1 block text-sm font-medium">Password</label><input id="ad-pass" type="password" required autoComplete="current-password" className={inputSm} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          <button type="submit" disabled={busy} className={cn(btnPrimary, "w-full py-2")}>{busy ? "Signing in…" : "Sign in to Admin"}</button>
          <p className="text-xs leading-5 text-muted-foreground">Live Mode requires an authorised administrator account and role. Administrator accounts are configured manually; there is no public sign-up.</p>
        </form>
      )}
      <div className="mt-6 rounded-md border border-dashed border-paper-edge bg-card/50 p-4">
        <h2 className="font-display text-2xl">Demo credentials — for evaluation only</h2>
        <dl className="mt-3 space-y-1.5 text-sm">
          <div className="flex flex-wrap gap-x-2"><dt className="text-muted-foreground">Email:</dt><dd><code>{DEMO_ADMIN_EMAIL}</code></dd></div>
          <div className="flex flex-wrap gap-x-2"><dt className="text-muted-foreground">Password:</dt><dd><code>{DEMO_ADMIN_PASSWORD}</code></dd></div>
        </dl>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Change or disable these demo credentials before any real deployment.</p>
        <button className={cn(btnGhost, "mt-4 w-full py-2")} onClick={onDemo}>Explore Demo Mode with sample data</button>
      </div>
    </Shell0>
  );
}

const NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/registrations", label: "Registrations", icon: Users },
  { to: "/admin/projects", label: "Projects", icon: FolderOpen },
  { to: "/admin/judges", label: "Judges & Scores", icon: Gavel },
  { to: "/admin/content", label: "Content & Dates", icon: CalendarDays },
  { to: "/admin/emails", label: "Emails", icon: Mail },
] as const;

function AdminShell({ onExitDemo }: { onExitDemo: () => void }) {
  const { mode, setMode, canLive, email } = useAdmin();
  const navigate = useNavigate();
  const signOut = async () => {
    if (canLive) await supabase.auth.signOut();
    onExitDemo();
    navigate({ to: "/admin" });
  };
  const demo = mode === "demo";
  return (
    <div className="min-h-screen bg-lavender/60">
      {demo && <div className="bg-[repeating-linear-gradient(135deg,oklch(0.75_0.14_75)_0_12px,oklch(0.8_0.13_80)_12px_24px)] px-4 py-1.5 text-center text-xs font-semibold text-ink"><span className="eyebrow">Demo Mode</span> · sample records only — nothing here is real or saved</div>}
      <div className="mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="min-w-0 border-b border-border bg-card lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block">
            <Link to="/" aria-label="Appathon home"><Wordmark /></Link>
            <p className="eyebrow text-[0.62rem] text-muted-foreground lg:mt-2">Organiser's control desk</p>
          </div>
          <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:overflow-visible">
            <ul className="flex gap-1 lg:flex-col">
              {NAV.map((n) => (
                <li key={n.to} className="shrink-0">
                  <Link to={n.to} activeOptions={{ exact: "exact" in n }} className="flex items-center gap-2.5 rounded-md border border-transparent px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                    activeProps={{ className: "!border-border !bg-lavender !text-foreground font-medium shadow-xs" }}>
                    <n.icon className="size-4 shrink-0" aria-hidden />{n.label}
                  </Link>
                </li>
              ))}
              <li className="shrink-0 lg:mt-2 lg:border-t lg:border-border lg:pt-2">
                <button onClick={signOut} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground">
                  <LogOut className="size-4 shrink-0" aria-hidden />{canLive ? "Sign out" : "Exit demo"}
                </button>
              </li>
            </ul>
          </nav>
          <div className="hidden space-y-3 px-5 py-4 lg:block">
            <Link to="/admin/audit" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ScrollText className="size-3.5" aria-hidden />Audit log</Link>
            {email && canLive && <p className="truncate text-xs text-muted-foreground" title={email}>{email}</p>}
          </div>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/70 px-5 py-3 backdrop-blur sm:px-8">
            <div role="group" aria-label="Data mode" className="inline-flex rounded-md border border-border bg-card p-0.5">
              <button aria-pressed={!demo} disabled={!canLive} onClick={() => setMode("live")} title={canLive ? undefined : "Sign in as an administrator to use Live Mode"}
                className={cn("eyebrow rounded-sm px-3 py-1 text-[0.66rem]", !demo ? "bg-ink text-ink-foreground" : "text-muted-foreground disabled:opacity-50")}>● Live Mode</button>
              <button aria-pressed={demo} onClick={() => setMode("demo")} className={cn("eyebrow rounded-sm px-3 py-1 text-[0.66rem]", demo ? "bg-amber-400 text-ink" : "text-muted-foreground")}>Demo Mode</button>
            </div>
            <Link to="/admin/audit" className="text-xs text-muted-foreground hover:text-foreground lg:hidden">Audit log</Link>
          </div>
          <main className="px-5 py-8 sm:px-8"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
