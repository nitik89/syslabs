"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CHALLENGES } from "@/data/challenges";
import { PATH, type StepKind } from "@/lib/path";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { MiniArch } from "@/components/challenges/mini-arch";
import { RoadmapStrip } from "@/components/roadmap/roadmap";
import { STEP_KIND, StepTile } from "@/components/roadmap/step-kind";
import { OPEN_TOUR_EVENT } from "@/components/shell/site-tour";
import { useAuth } from "@/components/auth/auth-provider";
import { HeroScene, type HeroPhase } from "./hero-scene";
import { APP_VERSION, CREATOR } from "@/lib/version";

const demo = CHALLENGES[0];

/** The same three verbs the path uses. */
const STEPS: { kind: StepKind; body: string }[] = [
  { kind: "read", body: "A short lesson about one idea, with a picture. Five minutes or so." },
  { kind: "fix", body: "A system that's failing because it's missing that idea. Find the problem and repair it." },
  { kind: "design", body: "A real product from a blank canvas. Run traffic through it until every test passes." },
];

const FAQ = [
  { q: "What is system design?", a: "Deciding which parts an app needs (servers, databases, caches, queues) and how they connect, so it stays fast and keeps working when lots of people use it." },
  { q: "Do I need experience?", a: "No. Step 1 explains what happens when you open a website, and every new word is explained as it comes up. If you're preparing for interviews, skip ahead to any stage or a mock interview." },
  { q: "Is it free?", a: "Yes, all of it. You don't need an account: progress is saved in your browser until you sign in." },
  { q: "Are the numbers real?", a: "They come from a simulator, not from real servers. It's built to teach cause and effect, not to measure hardware." },
];

const PREVIEW: Record<HeroPhase, { tag: string; title: string; stats: [string, string, boolean][] }> = {
  broken: {
    tag: "Failing",
    title: "Too many people, one database",
    stats: [
      ["Failed requests", "80%", false],
      ["Wait time", "5 s", false],
      ["Database", "500% busy", false],
    ],
  },
  fixed: {
    tag: "Healthy",
    title: "Fixed by adding a cache",
    stats: [
      ["Failed requests", "0.2%", true],
      ["Wait time", "9 ms", true],
      ["Database", "62% busy", true],
    ],
  },
};

function HeroPreview() {
  const [phase, setPhase] = useState<HeroPhase>("broken");
  const p = PREVIEW[phase];
  const ok = phase === "fixed";
  return (
    <div className="surface relative overflow-hidden rounded-2xl">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[12px] font-medium transition-colors",
            ok ? "bg-status-ok/15 text-status-ok" : "bg-status-crit/15 text-status-crit",
          )}
        >
          {p.tag}
        </span>
        <span className="truncate text-[13px] font-semibold" aria-live="polite">
          {p.title}
        </span>
        <span className="ml-auto hidden shrink-0 text-[13px] text-muted-foreground sm:inline">{demo.title}</span>
      </div>
      <HeroScene
        onPhase={setPhase}
        className="h-64 bg-background sm:h-72"
        fallback={<MiniArch graph={demo.startingDesign.graph} positions={demo.startingDesign.positions} labels className="h-full" />}
      />
      <dl className="grid grid-cols-3 gap-4 border-t border-border p-4">
        {p.stats.map(([label, value, good]) => (
          <div key={label}>
            <dt className="text-[12px] text-muted-foreground">{label}</dt>
            <dd className={cn("text-[15px] font-semibold tabular-nums", good ? "text-status-ok" : "text-status-crit")}>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Shown at / to first-time visitors who aren't signed in. */
export function Landing() {
  const { enabled, user } = useAuth();
  return (
    <div className="space-y-16 pb-16 md:space-y-24">
      <section className="grid items-center gap-10 pt-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-6">
          <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.03em] md:text-5xl">
            {/* One sentence per line; the spaces keep them apart for screen readers. */}
            <span className="block">Design systems. </span>
            <span className="block">Break them. </span>
            <span className="block">Learn why.</span>
          </h1>
          <p className="max-w-xl text-[16px] leading-relaxed text-muted-foreground">
            System design is choosing an app&apos;s parts and how they connect. Here you draw it, send traffic through it, see what breaks, and fix it. No experience needed.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href={PATH[0].href as "/"} className={buttonVariants({ size: "lg" })}>
              Start step 1 <ArrowRight />
            </Link>
            <Link href={`/challenges/${demo.id}`} className={buttonVariants({ variant: "outline", size: "lg" })}>
              Try a problem first
            </Link>
          </div>
          <p className="max-w-xl text-[14px] leading-relaxed text-muted-foreground">
            Free, with no sign-up.{" "}
            <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_TOUR_EVENT))} className="rounded-sm text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              Take the tour
            </button>
            {enabled && !user && (
              <>
                {" "}
                or{" "}
                <Link href="/login" className="text-brand-blue hover:underline">
                  create an account
                </Link>{" "}
                to keep your progress on every device
              </>
            )}
            .
          </p>
        </div>

        {/* Product preview: a live 3D run. The database melts down, a cache lands, traffic recovers. */}
        <HeroPreview />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
        <ol className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.kind} className="flex gap-3.5">
              <StepTile kind={s.kind} className="size-9 rounded-lg [&_svg]:size-[18px]" />
              <div className="space-y-1">
                <h3 className="text-[16px] font-semibold">{STEP_KIND[s.kind].label}</h3>
                <p className="text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">One path, six stages</h2>
            <p className="text-[14px] text-muted-foreground">{PATH.length} steps in order. Go at your own pace, or jump to any of them.</p>
          </div>
          <Link href="/roadmap" className="text-[14px] text-brand-blue hover:underline">
            See every step
          </Link>
        </div>
        <RoadmapStrip />
      </section>

      <section className="grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
        <dl className="divide-y divide-border border-y border-border">
          {FAQ.map((f) => (
            <div key={f.q} className="space-y-1 py-5">
              <dt className="text-[15px] font-semibold">{f.q}</dt>
              <dd className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-[13px] text-muted-foreground">
        <span>
          © 2026 SysLab v{APP_VERSION}, built by <span className="text-foreground">{CREATOR}</span>. All metrics are simulated.
        </span>
        <nav className="flex gap-4" aria-label="Legal">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/leaderboard" className="hover:text-foreground">
            Leaderboard
          </Link>
        </nav>
      </footer>
    </div>
  );
}
