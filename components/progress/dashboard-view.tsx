"use client";

/**
 * Home for someone who has started: one next step, the interview plan, where you are on the path, today's extras, and saved
 * designs. First-time visitors get the landing page instead. Scores and charts live on the Progress page.
 */
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ROADMAP } from "@/data/roadmap";
import { getDesign } from "@/data/designs";
import { PATH, doneSteps, nextStep } from "@/lib/path";
import { fmtDate } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { MiniArch } from "@/components/challenges/mini-arch";
import { Landing } from "@/components/landing/landing";
import { RoadmapStrip } from "@/components/roadmap/roadmap";
import { STEP_KIND, StepTile } from "@/components/roadmap/step-kind";
import { useAuth } from "@/components/auth/auth-provider";
import { ErrorBlock, LoadingBlock } from "./bits";
import { DailyRow } from "./daily-row";
import { PlanCard } from "./plan-card";
import { useProgressData } from "./use-progress";

export function DashboardView() {
  const { data, reload } = useProgressData();
  const { user } = useAuth();

  if (data.status === "loading") return <LoadingBlock label="Loading…" />;
  if (data.status === "error") return <ErrorBlock message={data.message} onRetry={reload} />;

  const { progress, lessonsRead, designs, plan, today } = data;
  const isNew = progress.activeDays.length === 0 && designs.length === 0 && Object.keys(progress.challenges).length === 0;
  // First-time visitors who aren't signed in see what SysLab is before a dashboard full of zeros.
  if (isNew && !user) return <Landing />;

  const done = doneSteps(progress.challenges, lessonsRead);
  const next = nextStep(done);
  const best = next ? progress.challenges[next.id]?.bestScore : undefined;

  return (
    <div className="space-y-10">
      <section className="space-y-4" aria-labelledby="next-step">
        <h1 id="next-step" className="text-3xl font-semibold tracking-[-0.02em]">
          {next ? (done.size > 0 ? "Your next step" : "Start here") : "You've finished the whole path"}
        </h1>
        {next ? (
          <div className="surface flex flex-wrap items-center gap-5 rounded-2xl p-5 md:p-6">
            <StepTile kind={next.kind} className="size-11 rounded-lg [&_svg]:size-5" />
            <div className="min-w-60 flex-1 space-y-1">
              <p className="text-[13px] text-muted-foreground">
                Stage {next.stage + 1}, {ROADMAP[next.stage].title}: step {next.n} of {ROADMAP[next.stage].steps.length}
              </p>
              <h2 className="text-xl font-semibold tracking-[-0.015em]">{next.title}</h2>
              <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
                {next.summary}
                {best !== undefined && ` Best score so far: ${best}. Some tests still fail.`}
              </p>
            </div>
            <Link href={next.href as "/"} className={buttonVariants({ size: "lg" })}>
              {best !== undefined ? "Continue" : STEP_KIND[next.kind].start} <ArrowRight />
            </Link>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-[15px] text-muted-foreground">
            <CheckCircle2 className="size-4 text-status-ok" aria-hidden="true" /> Try a mock interview, or beat your best scores.
          </p>
        )}
      </section>

      <PlanCard initial={plan} done={done} today={today} />

      <section className="space-y-5" aria-labelledby="path">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="path" className="text-[17px] font-semibold tracking-tight">
            Learning path
          </h2>
          <Link href="/roadmap" className="text-[14px] text-brand-blue hover:underline">
            {done.size} of {PATH.length} steps done, see all
          </Link>
        </div>
        <RoadmapStrip done={done} />
      </section>

      <section className="space-y-3" aria-labelledby="today">
        <h2 id="today" className="text-[17px] font-semibold tracking-tight">
          If you have a few more minutes
        </h2>
        <DailyRow progress={progress} today={today} />
      </section>

      {designs.length > 0 && (
        <section className="space-y-3" aria-labelledby="saved">
          <div className="flex items-baseline justify-between">
            <h2 id="saved" className="text-[17px] font-semibold tracking-tight">
              Saved designs
            </h2>
            <Link href="/progress" className="text-[14px] text-brand-blue hover:underline">
              See all
            </Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-3">
            {designs.slice(0, 3).map((d) => (
              <li key={d.id}>
                <Link
                  href={
                    d.challengeId
                      ? `${getDesign(d.challengeId) ? `/build/${d.challengeId}` : `/challenges/${d.challengeId}`}?design=${encodeURIComponent(d.id)}`
                      : `/lab?design=${encodeURIComponent(d.id)}`
                  }
                  className="surface surface-hover block overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <MiniArch graph={d.graph} positions={d.positions} className="h-20 border-b border-border bg-black/20" />
                  <div className="p-3.5">
                    <p className="truncate text-sm font-medium">{d.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {d.graph.nodes.length} components, {fmtDate(d.updatedAt)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
