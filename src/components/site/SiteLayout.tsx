import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative border-b border-border bg-lavender">
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl font-display display-lg">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, intro, invert = false }: { eyebrow: string; title: ReactNode; intro?: ReactNode; invert?: boolean }) {
  return (
    <div className="max-w-3xl">
      <p className={invert ? "eyebrow text-purple-soft" : "eyebrow text-primary"}>{eyebrow}</p>
      <h2 className="mt-3 font-display display-md">{title}</h2>
      {intro && <p className={invert ? "mt-4 text-lg text-ink-foreground/75" : "mt-4 text-lg text-muted-foreground"}>{intro}</p>}
    </div>
  );
}
