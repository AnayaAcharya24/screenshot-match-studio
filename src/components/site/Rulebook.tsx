import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CRITERIA, MAX_TOTAL } from "@/lib/criteria";
import { DISQUALIFICATION, RULE_CHAPTERS } from "@/lib/content";
import { Seal } from "./Wordmark";
import { cn } from "@/lib/utils";

type LeafDef = {
  id: string;
  frontLabel: string;
  backLabel: string;
  frontPage: number;
  backPage: number;
  frontDark?: boolean;
  backDark?: boolean;
  isCover?: boolean;
  front: ReactNode;
  back: ReactNode;
};

type NavItem = { id: string; label: string; spreadIndex: number };

const NAV_ITEMS: NavItem[] = [
  { id: "cover", label: "Cover", spreadIndex: 0 },
  { id: "eligibility", label: "01 · Eligibility", spreadIndex: 1 },
  { id: "team", label: "02–03 · Team & Originality", spreadIndex: 2 },
  { id: "submission", label: "04–05 · Submit & Q&A", spreadIndex: 3 },
  { id: "evaluation", label: "Evaluation (100)", spreadIndex: 4 },
  { id: "disqualification", label: "Disqualification", spreadIndex: 5 },
  { id: "closing", label: "Ready to build?", spreadIndex: 6 },
];

function ChapterPage({ index, pageNum }: { index: number; pageNum: number }) {
  const ch = RULE_CHAPTERS[index]!;
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-border/70 pb-2">
          <p className="eyebrow text-primary">Chapter {ch.num}</p>
          <span className="font-mono text-[11px] text-muted-foreground">p. {pageNum}</span>
        </div>
        <h2 className="mt-3 font-display text-3xl xl:text-4xl">{ch.title}</h2>
        <ol className="mt-4 space-y-2.5 text-[0.84rem] leading-relaxed xl:text-[0.9rem]">
          {ch.items.map((it, i) => (
            <li key={i} className="grid grid-cols-[1.8rem_1fr] gap-1">
              <span className="font-mono text-xs leading-6 text-primary">{ch.num}.{i + 1}</span>
              <span>{it}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-4 border-t border-border/50 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Appathon Rulebook · {ch.title}
      </p>
    </div>
  );
}

function buildLeaves(): { leaves: LeafDef[]; finalRight: ReactNode } {
  const leaves: LeafDef[] = [
    {
      id: "cover",
      frontLabel: "Book Cover",
      backLabel: "Opening Spread",
      frontPage: 0,
      backPage: 1,
      isCover: true,
      front: (
        <div className="flex h-full flex-col justify-between bg-lavender-deep p-8 text-foreground xl:p-11">
          <div className="flex items-center justify-between border-b border-primary/20 pb-3">
            <span className="eyebrow text-primary">APPATHON</span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Official Edition</span>
          </div>
          <div className="my-auto py-4">
            <p className="eyebrow text-primary/80">THE RULEBOOK</p>
            <h1 className="mt-3 font-display text-5xl leading-[0.98] xl:text-6xl">
              Play fair. <br />
              <em className="text-primary">Build honestly.</em>
            </h1>
            <p className="mt-6 font-hand text-2xl text-primary">scroll to open the book →</p>
          </div>
          <div className="flex items-end justify-between border-t border-primary/20 pt-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Social Impact Edition</p>
            <Seal className="size-16" />
          </div>
        </div>
      ),
      back: (
        <div className="flex h-full flex-col justify-between">
          <div>
            <p className="eyebrow text-primary">APPATHON — THE RULEBOOK</p>
            <h2 className="mt-4 font-display text-4xl xl:text-5xl">
              Play fair. <em className="text-primary">Build honestly.</em>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground xl:text-base">
              Read these before you register. By submitting, you agree to every rule on this page. Organisers’ decisions on eligibility and disqualification are final.
            </p>
            <p className="mt-6 font-hand text-2xl text-primary">— keep this handy</p>
          </div>
          <div className="flex items-end justify-between border-t border-border/50 pt-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">p. 1</span>
            <Seal className="size-16" />
          </div>
        </div>
      ),
    },
    {
      id: "ch1-ch2",
      frontLabel: "Chapter 01 — Eligibility",
      backLabel: "Chapter 02 — Team Participation Rules",
      frontPage: 2,
      backPage: 3,
      front: <ChapterPage index={0} pageNum={2} />,
      back: <ChapterPage index={1} pageNum={3} />,
    },
    {
      id: "ch3-ch4",
      frontLabel: "Chapter 03 — Project Originality",
      backLabel: "Chapter 04 — Submission Guidelines",
      frontPage: 4,
      backPage: 5,
      front: <ChapterPage index={2} pageNum={4} />,
      back: <ChapterPage index={3} pageNum={5} />,
    },
    {
      id: "ch5-eval1",
      frontLabel: "Chapter 05 — Presentation & Q&A",
      backLabel: "Evaluation Criteria (1–4)",
      frontPage: 6,
      backPage: 7,
      front: <ChapterPage index={4} pageNum={6} />,
      back: (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-border/70 pb-2">
              <p className="eyebrow text-primary">Evaluation Criteria</p>
              <span className="font-mono text-[11px] text-muted-foreground">p. 7</span>
            </div>
            <h2 className="mt-3 font-display text-3xl xl:text-4xl">How you are scored.</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground xl:text-sm">
              Every project is scored out of 100 across seven criteria by at least two judges. Shortlisted teams present live in the final round.
            </p>
            <ol className="mt-4 space-y-3">
              {CRITERIA.slice(0, 4).map((c, i) => (
                <li key={c.key}>
                  <div className="flex items-baseline justify-between gap-2 text-xs font-medium xl:text-sm">
                    <span><span className="font-mono text-primary">{i + 1}.</span> {c.title}</span>
                    <span className="shrink-0 font-mono text-xs">{c.max} marks</span>
                  </div>
                  <div aria-hidden className="mt-1 h-1.5 rounded-full bg-lavender-deep">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(c.max / 25) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground xl:text-xs">{c.note}</p>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-3 border-t border-border/50 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Appathon Rulebook · Evaluation Criteria
          </p>
        </div>
      ),
    },
    {
      id: "eval2-dq1",
      frontLabel: "Evaluation Criteria (5–7 & Total)",
      backLabel: "Disqualification Rules (1–4)",
      frontPage: 8,
      backPage: 9,
      backDark: true,
      front: (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-border/70 pb-2">
              <p className="eyebrow text-primary">Evaluation Criteria (cont.)</p>
              <span className="font-mono text-[11px] text-muted-foreground">p. 8</span>
            </div>
            <ol className="mt-4 space-y-3">
              {CRITERIA.slice(4).map((c, i) => (
                <li key={c.key}>
                  <div className="flex items-baseline justify-between gap-2 text-xs font-medium xl:text-sm">
                    <span><span className="font-mono text-primary">{i + 5}.</span> {c.title}</span>
                    <span className="shrink-0 font-mono text-xs">{c.max} marks</span>
                  </div>
                  <div aria-hidden className="mt-1 h-1.5 rounded-full bg-lavender-deep">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(c.max / 25) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-muted-foreground xl:text-xs">{c.note}</p>
                </li>
              ))}
            </ol>
            <div className="mt-5 rounded-lg border border-lavender-deep bg-lavender/60 p-4">
              <div className="flex items-baseline justify-between">
                <span className="eyebrow text-primary">Total Score</span>
                <span className="font-display text-3xl text-foreground">{MAX_TOTAL} marks</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Scored independently by at least two judges.</p>
            </div>
          </div>
          <p className="mt-3 border-t border-border/50 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Appathon Rulebook · 100 Marks Total
          </p>
        </div>
      ),
      back: (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-ink-foreground/15 pb-2">
              <p className="eyebrow text-purple-soft">Separate Section</p>
              <span className="font-mono text-[11px] text-ink-foreground/60">p. 9</span>
            </div>
            <h2 className="mt-3 font-display text-3xl xl:text-4xl">Disqualification Rules</h2>
            <ol className="mt-4 space-y-3 text-[0.84rem] leading-relaxed xl:text-[0.9rem]">
              {DISQUALIFICATION.slice(0, 4).map((d, i) => (
                <li key={i} className="grid grid-cols-[1.5rem_1fr] gap-1">
                  <span className="font-mono text-xs leading-6 text-purple-soft">{i + 1}.</span>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-3 border-t border-ink-foreground/15 pt-2 font-mono text-[10px] uppercase tracking-widest text-ink-foreground/60">
            Appathon Rulebook · Disqualification
          </p>
        </div>
      ),
    },
    {
      id: "dq2-closing",
      frontLabel: "Disqualification Rules (5–8)",
      backLabel: "Ready to build?",
      frontPage: 10,
      backPage: 11,
      frontDark: true,
      front: (
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-ink-foreground/15 pb-2">
              <p className="eyebrow text-purple-soft">Disqualification (cont.)</p>
              <span className="font-mono text-[11px] text-ink-foreground/60">p. 10</span>
            </div>
            <ol className="mt-4 space-y-3 text-[0.84rem] leading-relaxed xl:text-[0.9rem]">
              {DISQUALIFICATION.slice(4).map((d, i) => (
                <li key={i} className="grid grid-cols-[1.5rem_1fr] gap-1">
                  <span className="font-mono text-xs leading-6 text-purple-soft">{i + 5}.</span>
                  <span>{d}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 border-t border-ink-foreground/15 pt-4 text-xs leading-relaxed text-ink-foreground/80 xl:text-sm">
              Disqualified teams forfeit prizes and certificates. The organisers may publish the reason in general terms; individual scores are not published.
            </p>
          </div>
          <p className="mt-3 border-t border-ink-foreground/15 pt-2 font-mono text-[10px] uppercase tracking-widest text-ink-foreground/60">
            Appathon Rulebook · Final Notice
          </p>
        </div>
      ),
      back: (
        <div className="flex h-full flex-col justify-center">
          <p className="eyebrow text-primary">The end — and the start</p>
          <h2 className="mt-3 font-display text-5xl xl:text-6xl">READY TO BUILD?</h2>
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            You’ve read the rules. Gather your teammate, pick a real social problem, and build something that lasts.
          </p>
          <div className="mt-7 flex flex-col gap-3">
            <Link to="/register" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Register for Appathon
            </Link>
            <a href="/#social-impact" className="inline-flex h-11 items-center justify-center rounded-full border border-foreground/15 px-6 text-sm font-medium hover:border-primary">
              Explore Social Impact
            </a>
          </div>
        </div>
      ),
    },
  ];

  const finalRight = (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <Seal className="size-24" />
      <p className="mt-6 eyebrow text-primary">APPATHON</p>
      <p className="mt-2 font-hand text-3xl text-primary">see you at the finals</p>
      <p className="mt-4 max-w-xs text-xs text-muted-foreground">
        Questions about a rule? Reach the organisers anytime from the{" "}
        <Link to="/contact" className="text-primary underline underline-offset-4">Contact page</Link>.
      </p>
    </div>
  );

  return { leaves, finalRight };
}

function ChapterNav({ current, onGo }: { current: number; onGo: (spreadIndex: number) => void }) {
  return (
    <nav aria-label="Rulebook chapters">
      <ol className="flex flex-wrap gap-1.5">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onGo(item.spreadIndex)}
              aria-current={current === item.spreadIndex ? "step" : undefined}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition",
                current === item.spreadIndex
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-lavender-deep bg-card hover:border-primary",
              )}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Mobile, tablet and reduced-motion single-page book layout. */
function StackedBook() {
  const scrollTo = (id: string) => document.getElementById(`rb-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <div className="rulebook-stack mx-auto max-w-2xl px-4 py-10 sm:px-8">
      <ChapterNav current={-1} onGo={(idx) => scrollTo(NAV_ITEMS[idx]?.id ?? "cover")} />
      <div className="mt-8 space-y-6">
        <section id="rb-cover" className="scroll-mt-24 rounded-md bg-lavender-deep p-7 shadow-[var(--shadow-page)] sm:p-10">
          <p className="eyebrow text-primary">APPATHON — THE RULEBOOK</p>
          <h1 className="mt-3 font-display display-lg">Play fair. <em className="text-primary">Build honestly.</em></h1>
          <p className="mt-4 text-muted-foreground">Read these before you register. By submitting, you agree to every rule on this page. Organisers’ decisions on eligibility and disqualification are final.</p>
        </section>
        {RULE_CHAPTERS.map((ch, idx) => (
          <section key={ch.id} id={`rb-${ch.id}`} className="paper-grain scroll-mt-24 rounded-md p-6 shadow-[var(--shadow-page)] sm:p-10">
            <ChapterPage index={idx} pageNum={idx + 2} />
          </section>
        ))}
        <section id="rb-evaluation" className="paper-grain scroll-mt-24 rounded-md p-6 shadow-[var(--shadow-page)] sm:p-10">
          <p className="eyebrow text-primary">Evaluation Criteria</p>
          <h2 className="mt-2 font-display text-4xl">How you are scored.</h2>
          <p className="mt-3 text-sm text-muted-foreground">Every project is scored out of 100 across seven criteria by at least two judges. Shortlisted teams present live in the final round.</p>
          <ol className="mt-5 space-y-3">
            {CRITERIA.map((c, i) => (
              <li key={c.key}>
                <div className="flex items-baseline justify-between gap-3 text-sm font-medium">
                  <span><span className="font-mono text-xs text-primary">{i + 1}.</span> {c.title}</span>
                  <span className="shrink-0 font-mono text-xs">{c.max} marks</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-border pt-3 text-right font-display text-2xl">Total: {MAX_TOTAL} marks.</p>
        </section>
        <section id="rb-disqualification" className="scroll-mt-24 rounded-md bg-ink p-6 text-ink-foreground shadow-[var(--shadow-page)] sm:p-10">
          <p className="eyebrow text-purple-soft">Separate Section</p>
          <h2 className="mt-2 font-display text-4xl">Disqualification Rules</h2>
          <ol className="mt-5 space-y-2.5 text-sm">
            {DISQUALIFICATION.map((d, i) => (
              <li key={i} className="grid grid-cols-[1.5rem_1fr] gap-1"><span className="font-mono text-xs leading-6 text-purple-soft">{i + 1}.</span><span>{d}</span></li>
            ))}
          </ol>
          <p className="mt-5 border-t border-ink-foreground/15 pt-4 text-sm text-ink-foreground/80">
            Disqualified teams forfeit prizes and certificates. The organisers may publish the reason in general terms; individual scores are not published.
          </p>
        </section>
        <section id="rb-closing" className="paper-grain scroll-mt-24 rounded-md p-6 shadow-[var(--shadow-page)] sm:p-10">
          <p className="eyebrow text-primary">The end — and the start</p>
          <h2 className="mt-2 font-display display-lg">READY TO BUILD?</h2>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90">Register for Appathon</Link>
            <a href="/#social-impact" className="inline-flex h-12 items-center justify-center rounded-full border border-foreground/15 px-6 font-medium hover:border-primary">Explore Social Impact</a>
          </div>
        </section>
      </div>
    </div>
  );
}

const STEP_VH = 72;

/** Desktop: closed physical book opens and turns real 3D pages across the spine as you scroll. */
function TurningBook() {
  const wrap = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const { leaves, finalRight } = buildLeaves();
  const totalSpreads = leaves.length; // 0 = closed cover, 1..leaves.length = open spreads

  useEffect(() => {
    let raf = 0;
    const calc = () => {
      const el = wrap.current;
      if (!el) return;
      const step = (window.innerHeight * STEP_VH) / 100;
      const start = el.getBoundingClientRect().top + window.scrollY - 64;
      setP(Math.max(0, Math.min(totalSpreads, (window.scrollY - start) / step)));
    };
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(calc);
    };
    calc();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [totalSpreads]);

  const go = useCallback((spreadIndex: number) => {
    const el = wrap.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(totalSpreads, spreadIndex));
    const step = (window.innerHeight * STEP_VH) / 100;
    const start = el.getBoundingClientRect().top + window.scrollY - 64;
    window.scrollTo({ top: start + clamped * step + 2, behavior: "smooth" });
  }, [totalSpreads]);

  const currentSpread = Math.min(totalSpreads, Math.round(p));
  // Shift book from centered-closed (-25% X) to centered-open (0% X) as cover opens (p: 0 -> 1)
  const openProgress = Math.min(1, p);
  const bookShiftX = -25 * (1 - openProgress);

  return (
    <div className="rulebook-book">
      <div ref={wrap} style={{ height: `calc(${totalSpreads * STEP_VH}vh + 100vh - 4rem)` }}>
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] flex-col justify-center gap-4 px-8 py-5">
          {/* Top navigation & progress */}
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
            <ChapterNav current={currentSpread} onGo={go} />
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => go(currentSpread - 1)}
                disabled={currentSpread <= 0}
                aria-label="Previous spread"
                className="inline-flex size-8 items-center justify-center rounded-full border border-lavender-deep bg-card transition hover:border-primary disabled:opacity-35"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="min-w-[6.5rem] text-center eyebrow text-muted-foreground" aria-live="polite">
                {currentSpread === 0 ? "Cover" : `Spread ${currentSpread} / ${totalSpreads}`}
              </span>
              <button
                type="button"
                onClick={() => go(currentSpread + 1)}
                disabled={currentSpread >= totalSpreads}
                aria-label="Next spread"
                className="inline-flex size-8 items-center justify-center rounded-full border border-lavender-deep bg-card transition hover:border-primary disabled:opacity-35"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Scroll progress bar */}
          <div className="mx-auto h-1 w-full max-w-6xl overflow-hidden rounded-full bg-lavender-deep/80" aria-hidden>
            <div className="h-full rounded-full bg-primary transition-all duration-150" style={{ width: `${(p / totalSpreads) * 100}%` }} />
          </div>

          {/* 3D Physical Book Stage */}
          <div className="relative mx-auto aspect-[1.52/1] max-h-[calc(100vh-13.5rem)] w-full max-w-6xl [perspective:2600px]">
            <div
              className="relative size-full transition-transform duration-150 ease-out"
              style={{ transform: `translateX(${bookShiftX}%)`, transformStyle: "preserve-3d" }}
            >
              {/* Central spine shadow when open */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-8 -translate-x-1/2 transition-opacity duration-300"
                style={{
                  opacity: openProgress,
                  background: "linear-gradient(90deg, transparent, oklch(0.18 0.03 290 / 0.16) 46%, oklch(0.12 0.03 290 / 0.28) 50%, oklch(0.18 0.03 290 / 0.16) 54%, transparent)",
                }}
              />

              {/* Visible stacked page edges on the right */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-2 right-[-10px] w-3 rounded-r-sm bg-paper-edge shadow-md"
                style={{
                  backgroundImage: "repeating-linear-gradient(90deg, var(--paper) 0px, var(--paper) 1px, var(--paper-edge) 1px, var(--paper-edge) 2.5px)",
                }}
              />

              {/* Static back right page (revealed after last leaf turns) */}
              <article
                aria-label="Closing page"
                className="paper-grain absolute inset-y-0 right-0 w-1/2 overflow-y-auto rounded-r-lg p-8 shadow-[var(--shadow-page)] xl:p-10"
              >
                {finalRight}
              </article>

              {/* Turning 3D leaves */}
              {leaves.map((leaf, i) => {
                const t = Math.max(0, Math.min(1, p - i));
                const angle = -180 * t;
                const turned = t > 0.5;
                // Dynamic curl/shadow intensity peaks mid-turn (t = 0.5)
                const midTurn = Math.sin(t * Math.PI);
                return (
                  <div
                    key={leaf.id}
                    className="leaf absolute inset-y-0 left-1/2 w-1/2"
                    style={{
                      transform: `rotateY(${angle}deg)`,
                      zIndex: turned ? i + 2 : leaves.length - i + 2,
                    }}
                  >
                    {/* Front face (right-hand page before turning) */}
                    <article
                      aria-label={leaf.frontLabel}
                      className={cn(
                        "leaf-face absolute inset-0 overflow-y-auto rounded-r-lg",
                        leaf.isCover ? "border border-primary/25 p-0" : leaf.frontDark ? "bg-ink p-8 text-ink-foreground xl:p-10" : "paper-grain p-8 xl:p-10",
                      )}
                      style={{
                        boxShadow: `var(--shadow-page), inset 20px 0 28px -18px oklch(0.18 0.03 290 / ${0.22 + midTurn * 0.25})`,
                      }}
                    >
                      {leaf.front}
                    </article>

                    {/* Back face (left-hand page after turning across spine) */}
                    <article
                      aria-label={leaf.backLabel}
                      className={cn(
                        "leaf-face leaf-back absolute inset-0 overflow-y-auto rounded-l-lg p-8 xl:p-10",
                        leaf.backDark ? "bg-ink text-ink-foreground" : "paper-grain",
                      )}
                      style={{
                        boxShadow: `var(--shadow-page), inset -20px 0 28px -18px oklch(0.18 0.03 290 / ${0.22 + midTurn * 0.25})`,
                      }}
                    >
                      {leaf.back}
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Rulebook() {
  return (
    <div className="bg-lavender">
      <TurningBook />
      <StackedBook />
    </div>
  );
}
