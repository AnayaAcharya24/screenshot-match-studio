import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowDown, Award, Medal, ScrollText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteLayout, SectionHead } from "@/components/site/SiteLayout";
import { Reveal } from "@/components/site/Reveal";
import { Seal } from "@/components/site/Wordmark";
import { AnnouncementList } from "@/components/site/Announcements";
import { announcementsQuery, settingsQuery } from "@/lib/public-data";
import { show, showDate } from "@/lib/content";
import heroDesk from "@/assets/hero-desk.jpg";
import stageIdea from "@/assets/stage-idea.jpg";
import stageApp from "@/assets/stage-app.jpg";
import stageWin from "@/assets/stage-win.jpg";
import socialImg from "@/assets/social-impact.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Appathon — Your idea. Your application. Your chance to win." },
      { name: "description", content: "A one-month student application-building challenge where teams build apps that tackle a real-world social problem." },
      { property: "og:title", content: "Appathon — Your idea. Your application. Your chance to win." },
      { property: "og:description", content: "A one-month student application-building challenge focused on social impact." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(settingsQuery), context.queryClient.ensureQueryData(announcementsQuery)]);
  },
  component: Home,
});

const STAGES = [
  {
    n: "01",
    label: "Stage 01 — Your idea",
    title: "Your idea.",
    img: stageIdea,
    alt: "Open notebook with hand-drawn app wireframe sketches, sticky notes, and purple stationery",
    text: "It starts on paper: a problem you've seen, a sketch, a sticky note. Pick a real social problem worth solving.",
    note: "start messy",
  },
  {
    n: "02",
    label: "Stage 02 — Your application",
    title: "Your application.",
    img: stageApp,
    alt: "Laptop and smartphone displaying a polished community application interface",
    text: "Turn that idea into something real. Design, build and develop a functional technology product.",
    note: "build it real",
  },
  {
    n: "03",
    label: "Stage 03 — Your chance to win",
    title: "Your chance to win.",
    img: stageWin,
    alt: "Glass trophy, participation certificate, and finished application displayed on a laptop",
    text: "Present what you've built, demonstrate your impact and earn recognition for your work.",
    note: "own the room",
  },
];

function Home() {
  const { data: s } = useSuspenseQuery(settingsQuery);
  return (
    <SiteLayout>
      <IntegratedHero s={s} />

      {/* Competition */}
      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <SectionHead eyebrow="The competition" title={<>From Idea to <em className="text-primary">Impact.</em></>} intro="Four steps take your team from a problem worth solving to a product worth presenting." />
          <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Register your team", d: "The Team Leader registers both members and the project idea.", k: "Registration closes", v: showDate(s.regClose) },
              { t: "Build for a month", d: "Design and develop an original application on the Social Impact theme.", k: "Build period", v: "One month" },
              { t: "Submit your project", d: "Verify with your registration ID and upload your links and documents.", k: "Submission deadline", v: showDate(s.submissionDeadline) },
              { t: "Present & get recognised", d: "Shortlisted teams present live to the judges.", k: "Final presentation", v: showDate(s.finalDate) },
            ].map((c, i) => (
              <Reveal as="li" key={c.t} delay={i * 70} className="flex flex-col bg-card p-6">
                <span className="font-display text-5xl italic text-primary/40">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{c.t}</h3>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{c.d}</p>
                <p className="mt-6 border-t border-border pt-3 eyebrow text-muted-foreground">{c.k}</p>
                <p className="mt-1 text-sm font-medium">{c.v}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Social impact */}
      <section id="social-impact" className="scroll-mt-20 bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:py-28">
          <div>
            <SectionHead invert eyebrow="The theme" title={<>One theme. <em className="text-purple-soft">Meaningful change.</em></>} />
            <p className="mt-6 text-lg text-ink-foreground/80">
              Every team builds an application that addresses a real-world social problem — in health, education, access, safety, the environment or your own local community. The judges look first at who benefits and how meaningful that change is.
            </p>
            <ul className="mt-8 space-y-3 text-ink-foreground/85">
              {["Open to students currently enrolled in undergraduate (UG) degree programmes.", "Teams of exactly two: one Team Leader and one Team Partner.", "One project per team, built new for this event."].map((t) => (
                <li key={t} className="flex gap-3"><span aria-hidden className="mt-2.5 h-px w-5 shrink-0 bg-purple-soft" />{t}</li>
              ))}
            </ul>
            <Link to="/register" className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-primary-foreground px-7 font-medium text-primary transition hover:bg-lavender">
              Register Now <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Reveal className="relative">
            <img src={socialImg} alt="Two students showing a phone app to an older woman at a community centre" width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
            <p aria-hidden className="absolute -bottom-5 right-6 rotate-[-3deg] font-hand text-3xl text-purple-soft">real people, real problems</p>
          </Reveal>
        </div>
      </section>

      {/* Prizes */}
      <section className="paper-grain">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <SectionHead eyebrow="Recognition" title={<>What you're <em className="text-primary">building toward.</em></>} />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              { icon: Award, t: "First Prize", v: show(s.firstPrize) },
              { icon: Medal, t: "Second Prize", v: show(s.secondPrize) },
              { icon: ScrollText, t: "Participation Certificates", v: "For every participant with a valid submission" },
            ].map((p, i) => (
              <Reveal key={p.t} delay={i * 70} className="border-t-2 border-primary pt-6">
                <p.icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-4 font-display text-3xl">{p.t}</h3>
                <p className="mt-2 text-muted-foreground">{p.v}</p>
              </Reveal>
            ))}
          </div>
          <Link to="/prizes" className="mt-10 inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline">See prize details <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </section>

      {/* Announcements */}
      <section className="bg-background">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:py-24">
          <SectionHead eyebrow="Notice board" title="Announcements" />
          <div className="mt-10"><AnnouncementList /></div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="torn-top -mt-6 bg-lavender">
        <div className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8">
          <h2 className="font-display display-lg">Have an idea? <em className="text-primary">Build it here.</em></h2>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 font-medium text-primary-foreground hover:bg-primary/90">Register Now</Link>
            <Link to="/submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/15 bg-card px-8 font-medium hover:border-primary">Submit Project</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function IntegratedHero({ s }: { s: Record<string, string> }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = wrapRef.current;
      if (!el || window.innerWidth < 1024) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      setProgress(raw);
      setActive(raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const jumpToStage = (idx: number) => {
    setActive(idx);
    const el = wrapRef.current;
    if (!el || window.innerWidth < 1024) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const top = el.getBoundingClientRect().top + window.scrollY + (idx / 2.2) * scrollable;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const current = STAGES[active] ?? STAGES[0]!;
  const meta = [
    ["Registration", showDate(s["regOpen"])],
    ["Event Date", showDate(s["eventDate"])],
    ["Venue", show(s["venue"])],
  ] as const;

  return (
    <section aria-label="Appathon hero" className="relative bg-lavender">
      {/* Desktop: controlled scroll-driven 3-stage hero */}
      <div ref={wrapRef} className="hidden lg:block lg:min-h-[210vh]">
        <div className="sticky top-16 flex min-h-[calc(100vh-4rem)] items-center">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-8 py-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="relative z-10">
              <p className="eyebrow text-primary">Welcome to Appathon.</p>
              <h1 className="mt-4 font-display display-xl">
                Your idea. <br />
                Your <em className="text-primary">application.</em> <br />
                Your chance to win.
              </h1>
              <p className="mt-5 max-w-lg text-base text-muted-foreground xl:text-lg">
                A one-month application-building challenge where students turn imagination into functional technology products.
              </p>

              {/* Synchronized stage storytelling block */}
              <div className="mt-6 rounded-xl border border-lavender-deep bg-card/85 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xs">
                <div className="flex items-center justify-between gap-3">
                  <p className="eyebrow text-primary" aria-live="polite">{current.label}</p>
                  <span className="font-hand text-2xl text-primary">— {current.note}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/90 xl:text-base">{current.text}</p>
                <div className="mt-4 flex items-center gap-2" role="tablist" aria-label="Journey stages">
                  {STAGES.map((st, i) => (
                    <button
                      key={st.n}
                      type="button"
                      role="tab"
                      aria-selected={active === i}
                      onClick={() => jumpToStage(i)}
                      className="group flex flex-1 flex-col gap-1.5 text-left"
                    >
                      <span className="h-1 w-full overflow-hidden rounded-full bg-lavender-deep">
                        <span
                          className="block h-full rounded-full bg-primary transition-all duration-300"
                          style={{
                            width:
                              i < active
                                ? "100%"
                                : i === active
                                  ? `${Math.max(25, Math.min(100, ((progress - i * 0.33) / 0.34) * 100))}%`
                                  : "0%",
                          }}
                        />
                      </span>
                      <span className={`font-mono text-[10px] uppercase tracking-wider transition-colors ${active === i ? "text-primary font-semibold" : "text-muted-foreground group-hover:text-foreground"}`}>
                        {st.n} · {st.title.replace(".", "")}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-medium text-primary-foreground transition hover:bg-primary/90">
                  Begin Journey <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a href="/#social-impact" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/15 bg-card px-7 font-medium transition hover:border-primary">
                  Explore Competition <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>

              <dl className="mt-7 grid max-w-lg grid-cols-3 gap-px overflow-hidden rounded-lg border border-lavender-deep bg-lavender-deep">
                {meta.map(([k, v]) => (
                  <div key={k} className="bg-card px-4 py-2.5">
                    <dt className="eyebrow text-muted-foreground">{k}</dt>
                    <dd className="mt-0.5 text-sm font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-soft)]">
                {STAGES.map((st, i) => (
                  <img
                    key={st.n}
                    src={st.img}
                    alt={i === active ? st.alt : ""}
                    aria-hidden={i !== active}
                    width={1312}
                    height={1199}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className="absolute inset-0 size-full object-cover transition-all duration-700"
                    style={{
                      opacity: active === i ? 1 : 0,
                      transform: active === i ? "scale(1)" : "scale(1.04)",
                    }}
                  />
                ))}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/25 to-transparent p-6 text-ink-foreground">
                  <p className="eyebrow text-purple-soft">{current.label}</p>
                  <p className="mt-1 font-display text-3xl">{current.title}</p>
                </div>
              </div>
              <Seal className="absolute -bottom-8 -left-8 size-28 rotate-[-12deg] rounded-full bg-background p-1" />
              <p aria-hidden className="absolute -top-6 right-4 rotate-[3deg] font-hand text-3xl text-primary">scroll the journey ↓</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet: naturally stacked cohesive hero */}
      <div className="lg:hidden">
        <div className="mx-auto max-w-3xl px-5 pb-16 pt-10 sm:px-8 md:pt-14">
          <p className="eyebrow text-primary">Welcome to Appathon.</p>
          <h1 className="mt-4 font-display display-xl">
            Your idea. Your <em className="text-primary">application.</em> Your chance to win.
          </h1>
          <p className="mt-5 text-base text-muted-foreground sm:text-lg">
            A one-month application-building challenge where students turn imagination into functional technology products.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-medium text-primary-foreground transition hover:bg-primary/90">
              Begin Journey <ArrowRight className="size-4" aria-hidden />
            </Link>
            <a href="/#social-impact" className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/15 bg-card px-7 font-medium transition hover:border-primary">
              Explore Competition <ArrowDown className="size-4" aria-hidden />
            </a>
          </div>
          <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-lavender-deep bg-lavender-deep sm:grid-cols-3">
            {meta.map(([k, v]) => (
              <div key={k} className="bg-card px-4 py-3">
                <dt className="eyebrow text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 space-y-6">
            <div className="overflow-hidden rounded-xl shadow-[var(--shadow-soft)]">
              <img src={heroDesk} alt="Overhead view of a creative desk with a laptop, phone, sketches and sticky notes" width={1536} height={1024} fetchPriority="high" className="aspect-[16/10] w-full object-cover" />
            </div>
            <ol className="space-y-5">
              {STAGES.map((st, i) => (
                <li key={st.n} className="overflow-hidden rounded-xl border border-lavender-deep bg-card">
                  <img src={st.img} alt={st.alt} width={1312} height={1199} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="eyebrow text-primary">{st.label}</p>
                      <span aria-hidden className="font-hand text-xl text-primary">— {st.note}</span>
                    </div>
                    <h2 className="mt-2 font-display text-3xl">{st.title}</h2>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
