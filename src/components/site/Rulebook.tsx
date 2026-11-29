import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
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
            <p className="mt-6 font-hand text-2xl text-primary">tap the cover to open →</p>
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


/** Ignore page-turn clicks that land on links/buttons or end a text selection. */
function shouldTurn(e: MouseEvent) {
  const t = e.target as HTMLElement;
  if (t.closest("a,button,input,textarea,select")) return false;
  const sel = typeof window !== "undefined" ? window.getSelection() : null;
  if (sel && sel.toString().length > 0) return false;
  return true;
}

function ChapterNav({ activeId, onGo, onPrev, onNext, atStart, atEnd, status }: {
  activeId: string; onGo: (id: string) => void; onPrev: () => void; onNext: () => void; atStart: boolean; atEnd: boolean; status: string;
}) {
  const arrow = "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-lavender-deep bg-card shadow-sm transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-lavender-deep disabled:hover:text-inherit";
  return (
    <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3">
      <button type="button" onClick={onPrev} disabled={atStart} aria-label={atStart ? "Previous page (at the cover)" : "Previous page"} className={arrow}>
        <ChevronLeft className="size-5" />
      </button>
      <nav aria-label="Rulebook chapters" className="min-w-0">
        <ol className="flex gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] md:flex-wrap md:justify-center">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onGo(item.id)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs transition",
                    active ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-soft)]" : "border-lavender-deep bg-card hover:border-primary hover:text-primary",
                  )}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <button type="button" onClick={onNext} disabled={atEnd} aria-label={atEnd ? "Next page (end of book)" : "Next page"} className={arrow}>
        <ChevronRight className="size-5" />
      </button>
      <p className="col-span-3 text-center eyebrow text-muted-foreground" aria-live="polite">{status}</p>
    </div>
  );
}

const TURN_MS = 900;

function CornerHint({ side, dark }: { side: "left" | "right"; dark?: boolean | undefined }) {
  return (
    <span
      aria-hidden
      className={cn("pointer-events-none absolute bottom-0 size-10 opacity-60 transition-opacity group-hover:opacity-100", side === "right" ? "right-0 rounded-tl-lg" : "left-0 rounded-tr-lg")}
      style={{
        background: side === "right"
          ? `linear-gradient(315deg, transparent 45%, ${dark ? "oklch(0.35 0.05 290)" : "var(--paper-edge)"} 50%, oklch(0.3 0.05 290 / 0.12) 60%, transparent 75%)`
          : `linear-gradient(45deg, transparent 45%, ${dark ? "oklch(0.35 0.05 290)" : "var(--paper-edge)"} 50%, oklch(0.3 0.05 290 / 0.12) 60%, transparent 75%)`,
      }}
    />
  );
}

function useTurning() {
  const [turning, setTurning] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mark = useCallback((i: number) => {
    setTurning(i);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setTurning(null), TURN_MS);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return { turning, mark };
}

function onArrowKeys(prev: () => void, next: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
  };
}

/** Tablet & desktop: two-page spread. Spread 0 = closed cover; spread k shows leaf k-1 back (left) and leaf k front (right). */
function SpreadBook() {
  const { leaves, finalRight } = buildLeaves();
  const total = leaves.length;
  const [spread, setSpread] = useState(0);
  const { turning, mark } = useTurning();

  const go = useCallback((target: number) => {
    const t = Math.max(0, Math.min(total, target));
    setSpread((cur) => {
      if (t === cur) return cur;
      mark(t > cur ? t - 1 : t);
      return t;
    });
  }, [total, mark]);
  const prev = () => go(spread - 1);
  const next = () => go(spread + 1);
  const open = spread > 0;
  const activeId = NAV_ITEMS.find((n) => n.spreadIndex === spread)?.id ?? "cover";

  return (
    <div className="hidden md:block">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 lg:px-8">
        <ChapterNav
          activeId={activeId}
          onGo={(id) => go(NAV_ITEMS.find((n) => n.id === id)!.spreadIndex)}
          onPrev={prev}
          onNext={next}
          atStart={spread === 0}
          atEnd={spread === total}
          status={spread === 0 ? "Closed · tap the cover to open" : spread === total ? `Spread ${spread} / ${total} · end of book` : `Spread ${spread} / ${total} · tap a page to turn`}
        />
        <div
          role="region"
          aria-label="Appathon rulebook"
          tabIndex={0}
          onKeyDown={onArrowKeys(prev, next)}
          className="relative mx-auto aspect-[1.5/1] w-full max-h-[calc(100vh-12rem)] min-h-[440px] rounded-lg [perspective:2600px] focus-visible:outline-offset-8"
        >
          {/* desk shadow */}
          <div aria-hidden className="pointer-events-none absolute -bottom-6 left-[8%] right-[8%] h-10 rounded-[50%] bg-ink/25 blur-2xl transition-all duration-700" style={{ left: open ? "4%" : "54%", right: open ? "4%" : "4%" }} />
          <div
            className="relative size-full transition-transform duration-700 ease-[cubic-bezier(0.3,0.7,0.2,1)]"
            style={{ transform: `translateX(${open ? 0 : -25}%)`, transformStyle: "preserve-3d" }}
          >
            {/* Back cover board, visible beneath pages */}
            <div aria-hidden className="absolute -inset-y-2 right-[-6px] w-[calc(50%+6px)] rounded-r-xl bg-primary/80 shadow-[var(--shadow-page)]" />
            {open && <div aria-hidden className="absolute -inset-y-2 left-[-6px] w-[calc(50%+6px)] rounded-l-xl bg-primary/80" />}
            {/* page edges */}
            <div aria-hidden className="pointer-events-none absolute inset-y-1 right-[-5px] w-2 rounded-r-sm" style={{ backgroundImage: "repeating-linear-gradient(90deg, var(--paper) 0px, var(--paper) 1px, var(--paper-edge) 1px, var(--paper-edge) 2.5px)" }} />
            {open && <div aria-hidden className="pointer-events-none absolute inset-y-1 left-[-5px] w-2 rounded-l-sm" style={{ backgroundImage: "repeating-linear-gradient(90deg, var(--paper-edge) 0px, var(--paper-edge) 1.5px, var(--paper) 1.5px, var(--paper) 2.5px)" }} />}
            {/* spine gutter */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-[60] w-10 -translate-x-1/2 transition-opacity duration-500" style={{ opacity: open ? 1 : 0, background: "linear-gradient(90deg, transparent, oklch(0.18 0.03 290 / 0.14) 44%, oklch(0.12 0.03 290 / 0.3) 50%, oklch(0.18 0.03 290 / 0.14) 56%, transparent)" }} />

            <article aria-label="Closing page" className="paper-grain absolute inset-y-0 right-0 w-1/2 overflow-y-auto rounded-r-lg p-7 lg:p-10">
              {finalRight}
            </article>

            {leaves.map((leaf, i) => {
              const turned = i < spread;
              const z = turning === i ? 100 : turned ? i + 2 : total - i + 2;
              const isTopRight = i === spread; // front face currently on the right
              const isTopLeft = i === spread - 1; // back face currently on the left
              return (
                <div key={leaf.id} className="leaf absolute inset-y-0 left-1/2 w-1/2" style={{ transform: `rotateY(${turned ? -180 : 0}deg)`, zIndex: z, transition: `transform ${TURN_MS}ms cubic-bezier(0.45, 0.05, 0.25, 1)` }}>
                  <article
                    aria-label={leaf.frontLabel}
                    aria-hidden={!isTopRight}
                    onClick={(e) => { if (isTopRight && shouldTurn(e)) next(); }}
                    className={cn(
                      "group leaf-face absolute inset-0 overflow-y-auto rounded-r-lg",
                      isTopRight && "cursor-pointer",
                      leaf.isCover ? "border border-primary/25 p-0" : leaf.frontDark ? "bg-ink p-7 text-ink-foreground lg:p-10" : "paper-grain p-7 lg:p-10",
                    )}
                    style={{ boxShadow: "inset 22px 0 30px -20px oklch(0.18 0.03 290 / 0.3)" }}
                  >
                    {leaf.isCover && <span aria-hidden className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-primary/35 to-transparent" />}
                    {leaf.front}
                    {isTopRight && <CornerHint side="right" dark={leaf.frontDark} />}
                  </article>
                  <article
                    aria-label={leaf.backLabel}
                    aria-hidden={!isTopLeft}
                    onClick={(e) => { if (isTopLeft && shouldTurn(e)) prev(); }}
                    className={cn(
                      "group leaf-face leaf-back absolute inset-0 overflow-y-auto rounded-l-lg p-7 lg:p-10",
                      isTopLeft && "cursor-pointer",
                      leaf.backDark ? "bg-ink text-ink-foreground" : "paper-grain",
                    )}
                    style={{ boxShadow: "inset -22px 0 30px -20px oklch(0.18 0.03 290 / 0.3)" }}
                  >
                    {leaf.back}
                    {isTopLeft && <CornerHint side="left" dark={leaf.backDark} />}
                  </article>
                </div>
              );
            })}
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">Tip: click the right page to turn forward, the left page to go back, or use ← → keys.</p>
      </div>
    </div>
  );
}

/** Mobile: same book, one page at a time; each page turns away around the spine. */
function SingleBook() {
  const { leaves, finalRight } = buildLeaves();
  type P = { id: string; label: string; node: ReactNode; dark?: boolean | undefined; cover?: boolean };
  const pages: P[] = [];
  leaves.forEach((l, i) => {
    if (i === 0) pages.push({ id: "cover", label: l.frontLabel, node: l.front, cover: true });
    pages.push({ id: `${l.id}-b`, label: l.backLabel, node: l.back, dark: l.backDark });
    const nextLeaf = leaves[i + 1];
    if (nextLeaf) pages.push({ id: `${nextLeaf.id}-f`, label: nextLeaf.frontLabel, node: nextLeaf.front, dark: nextLeaf.frontDark });
  });
  pages.push({ id: "final", label: "Closing page", node: finalRight });
  // page index for each nav section: cover 0, p2 eligibility, p3 team, p5 submission, p7 evaluation, p9 disqualification, p11 closing
  const navPage: Record<string, number> = { cover: 0, eligibility: 2, team: 3, submission: 5, evaluation: 7, disqualification: 9, closing: 11 };
  const last = pages.length - 1;
  const [page, setPage] = useState(0);
  const { turning, mark } = useTurning();
  const go = useCallback((target: number) => {
    const t = Math.max(0, Math.min(last, target));
    setPage((cur) => {
      if (t === cur) return cur;
      mark(t > cur ? t - 1 : t);
      return t;
    });
  }, [last, mark]);
  const prev = () => go(page - 1);
  const next = () => go(page + 1);
  const activeId = [...NAV_ITEMS].reverse().find((n) => navPage[n.id]! <= page)?.id ?? "cover";

  return (
    <div className="md:hidden">
      <div className="flex flex-col gap-5 px-4 py-8">
        <ChapterNav
          activeId={activeId}
          onGo={(id) => go(navPage[id]!)}
          onPrev={prev}
          onNext={next}
          atStart={page === 0}
          atEnd={page === last}
          status={page === 0 ? "Closed · tap the cover to open" : page === last ? `Page ${page} / ${last} · end of book` : `Page ${page} / ${last}`}
        />
        <div
          role="region"
          aria-label="Appathon rulebook"
          tabIndex={0}
          onKeyDown={onArrowKeys(prev, next)}
          className="relative mx-auto h-[min(72vh,620px)] w-full max-w-md [perspective:1800px]"
        >
          <div aria-hidden className="absolute -inset-y-1.5 -right-1.5 left-0 rounded-r-xl bg-primary/80 shadow-[var(--shadow-page)]" />
          <div aria-hidden className="pointer-events-none absolute inset-y-1 -right-1 w-1.5 rounded-r-sm" style={{ backgroundImage: "repeating-linear-gradient(90deg, var(--paper) 0px, var(--paper) 1px, var(--paper-edge) 1px, var(--paper-edge) 2px)" }} />
          <div aria-hidden className="absolute inset-y-0 left-0 z-[80] w-2.5 rounded-l-sm bg-gradient-to-r from-primary/70 to-primary/10" />
          {pages.map((pg, i) => {
            const turned = i < page;
            const isTop = i === page;
            const z = turning === i ? 100 : turned ? i + 1 : pages.length - i + 1;
            // Pages more than one behind are hidden to avoid overdraw
            const hidden = i > page + 1 || (turned && turning !== i);
            return (
              <article
                key={pg.id}
                aria-label={pg.label}
                aria-hidden={!isTop}
                onClick={(e) => {
                  if (!isTop || !shouldTurn(e)) return;
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  if (i > 0 && e.clientX - r.left < r.width * 0.3) prev(); else next();
                }}
                className={cn(
                  "group leaf leaf-face absolute inset-0 overflow-y-auto rounded-r-lg",
                  isTop && "cursor-pointer",
                  pg.cover ? "border border-primary/25" : pg.dark ? "bg-ink p-6 text-ink-foreground" : "paper-grain p-6",
                  hidden && "invisible",
                )}
                style={{
                  transform: `rotateY(${turned ? -180 : 0}deg)`,
                  zIndex: z,
                  transition: `transform ${TURN_MS}ms cubic-bezier(0.45, 0.05, 0.25, 1), visibility 0s ${turned ? TURN_MS : 0}ms`,
                  boxShadow: "inset 18px 0 24px -18px oklch(0.18 0.03 290 / 0.3)",
                }}
              >
                {pg.node}
                {isTop && i !== last && <CornerHint side="right" dark={pg.dark} />}
                {isTop && i > 0 && <CornerHint side="left" dark={pg.dark} />}
              </article>
            );
          })}
        </div>
        <p className="text-center text-xs text-muted-foreground">Tap the right side of a page to turn forward, the left edge to go back.</p>
      </div>
    </div>
  );
}

export function Rulebook() {
  return (
    <div className="bg-lavender">
      <SpreadBook />
      <SingleBook />
    </div>
  );
}
