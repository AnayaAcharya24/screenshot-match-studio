import { Link } from "@tanstack/react-router";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetClose, SheetDescription } from "@/components/ui/sheet";
import { Wordmark } from "./Wordmark";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/rules", label: "Rules" },
  { to: "/prizes", label: "Prizes" },
  { to: "/schedule", label: "Schedule" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/submit", label: "Submit" },
] as const;

function ScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        setP(h > 0 ? window.scrollY / h : 0);
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return <div aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary" style={{ transform: `scaleX(${p})` }} />;
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="shrink-0" aria-label="Appathon home"><Wordmark /></Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground" activeProps={{ className: "text-foreground font-medium" }}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/register" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
            Register Now <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <button type="button" onClick={() => setOpen(true)} className="inline-flex size-10 items-center justify-center rounded-full border border-border lg:hidden" aria-label="Open menu" aria-expanded={open}>
            <Menu className="size-5" aria-hidden />
          </button>
        </div>
      </div>
      <ScrollProgress />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full max-w-sm bg-lavender p-0 [&>button]:hidden">
          <div className="flex h-16 items-center justify-between border-b border-lavender-deep px-6">
            <SheetTitle><Wordmark /></SheetTitle>
            <SheetDescription className="sr-only">Site navigation</SheetDescription>
            <SheetClose className="inline-flex size-10 items-center justify-center rounded-full border border-lavender-deep" aria-label="Close menu">
              <X className="size-5" aria-hidden />
            </SheetClose>
          </div>
          <nav aria-label="Mobile" className="px-6 py-6">
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: n.to === "/" }} className="block py-2.5 font-display text-3xl" activeProps={{ className: "italic text-primary" }}>{n.label}</Link>
                </li>
              ))}
            </ul>
            <Link to="/register" onClick={() => setOpen(false)} className="mt-8 flex h-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              Register your team
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
