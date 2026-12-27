"use client";

/**
 * The learning path on screen: the six-stage strip (Home, landing page) and the full page with every step.
 * The order itself lives in data/roadmap.ts.
 */
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronDown, Flag } from "lucide-react";
import { ROADMAP } from "@/data/roadmap";
import { PATH, doneSteps, nextStep, type PathStep } from "@/lib/path";
import { cn } from "@/lib/utils";
import { DifficultyPill } from "@/components/challenges/challenge-list";
import { ErrorBlock, LoadingBlock } from "@/components/progress/bits";
import { useProgressData } from "@/components/progress/use-progress";
import { buttonVariants } from "@/components/ui/button";
import { STEP_KIND, StepTile } from "./step-kind";

const NOTHING_DONE = new Set<string>();
const stepsOf = (stage: number) => PATH.filter((s) => s.stage === stage);

/** Six stations on a line. Each ring fills as its steps are finished. */
export function RoadmapStrip({ done = NOTHING_DONE }: { done?: Set<string> }) {
  return (
    <div className="relative overflow-x-auto pb-1">
      <ol className="relative grid min-w-[720px] grid-cols-6 gap-3" aria-label="Learning path stages">
        <div className="pointer-events-none absolute left-[8.33%] right-[8.33%] top-[22px] h-[3px] rounded-full bg-white/[0.08]" aria-hidden="true">
          <div className="h-full rounded-full bg-brand-blue transition-[width] duration-700" style={{ width: `${(done.size / PATH.length) * 100}%` }} />
        </div>
        {ROADMAP.map((s, i) => {
          const steps = stepsOf(i);
          const finished = steps.filter((x) => done.has(x.id)).length;
          return (
            <li key={s.id} className="relative flex flex-col items-center text-center">
              <div
                className="relative z-10 flex size-11 items-center justify-center rounded-full"
                style={{
                  // A solid mix hides the line behind the ring. oklab, because oklch drifts towards red between white and slate.
                  background: `conic-gradient(var(--brand-blue) ${(finished / steps.length) * 360}deg, color-mix(in oklab, var(--ink) 14%, var(--background)) 0deg)`,
                }}
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-background text-[13px] font-semibold tabular-nums">
                  {finished === steps.length ? <CheckCircle2 className="size-4 text-status-ok" aria-label="Stage complete" /> : i + 1}
                </span>
              </div>
              <p className="mt-2.5 text-[14px] font-semibold tracking-tight">{s.title}</p>
              <p className="text-[12px] tabular-nums text-muted-foreground">{finished > 0 ? `${finished} of ${steps.length} done` : `${steps.length} steps`}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One line of the path: what to do, its title, and whether it's finished. */
function StepRow({ step, done, isNext, last }: { step: PathStep; done: boolean; isNext: boolean; last: boolean }) {
  return (
    <li>
      <Link
        href={step.href as "/"}
        aria-current={isNext ? "step" : undefined}
        className={cn(
          "flex items-center gap-3 px-4 py-2.5 outline-none transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.05] sm:px-5",
          isNext && "bg-brand-blue/[0.08] py-4",
        )}
      >
        <span className="w-5 shrink-0 text-right text-[13px] tabular-nums text-muted-foreground">{step.n}</span>
        <StepTile kind={step.kind} />
        <span className="w-12 shrink-0 text-[13px] text-muted-foreground max-sm:sr-only">{STEP_KIND[step.kind].label}</span>
        <span className="min-w-0 flex-1">
          <span className={cn("block text-[14px] font-medium", !isNext && "truncate", done && "text-muted-foreground")}>{step.title}</span>
          {isNext && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{step.summary}</span>}
        </span>
        {last && (
          <span className="flex shrink-0 items-center gap-1 text-[12px] text-muted-foreground max-sm:hidden">
            <Flag className="size-3" aria-hidden="true" /> Checkpoint
          </span>
        )}
        {done ? (
          <CheckCircle2 className="size-[18px] shrink-0 text-status-ok" aria-label="Done" />
        ) : isNext ? (
          // Looks like a button; the whole row is the link.
          <span className={buttonVariants({ size: "sm" })}>
            Start <ArrowRight />
          </span>
        ) : step.difficulty ? (
          <DifficultyPill difficulty={step.difficulty} />
        ) : (
          <span className="shrink-0 text-[13px] text-muted-foreground">{step.minutes} min</span>
        )}
      </Link>
    </li>
  );
}

/** Full page: how it works in one line, then every stage. Only the stage you're on is open. */
export function RoadmapView() {
  const { data, reload } = useProgressData();
  if (data.status === "loading") return <LoadingBlock label="Loading your path…" />;
  if (data.status === "error") return <ErrorBlock message={data.message} onRetry={reload} />;
  const done = doneSteps(data.progress.challenges, data.lessonsRead);
  const next = nextStep(done);

  return (
    <div className="space-y-6">
      <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-3" aria-label="The three kinds of step">
        {(
          [
            ["read", "a short lesson about one idea"],
            ["fix", "a broken system that needs that idea"],
            ["design", "one yourself from a blank canvas"],
          ] as const
        ).map(([kind, text]) => (
          <li key={kind} className="flex items-center gap-3 text-[14px] text-muted-foreground">
            <StepTile kind={kind} />
            <span>
              <span className="font-semibold text-foreground">{STEP_KIND[kind].label}</span> {text}
            </span>
          </li>
        ))}
      </ul>

      <div className="space-y-3">
        {ROADMAP.map((s, i) => {
          const steps = stepsOf(i);
          const finished = steps.filter((x) => done.has(x.id)).length;
          return (
            <details key={s.id} open={next ? next.stage === i : false} className="surface group overflow-hidden rounded-2xl">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-4 outline-none transition-colors hover:bg-white/[0.02] focus-visible:bg-white/[0.04] sm:p-5 [&::-webkit-details-marker]:hidden">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] text-[14px] font-semibold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-semibold tracking-tight">{s.title}</span>
                  <span className="block text-[13px] leading-snug text-muted-foreground max-sm:hidden">{s.blurb}</span>
                </span>
                <span className={cn("shrink-0 text-[13px] tabular-nums", finished === steps.length ? "text-status-ok" : "text-muted-foreground")}>
                  {finished === steps.length ? "Complete" : finished > 0 ? `${finished} of ${steps.length} done` : `${steps.length} steps`}
                </span>
                <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ol className="divide-y divide-border border-t border-border">
                {steps.map((step) => (
                  <StepRow key={step.id} step={step} done={done.has(step.id)} isNext={step === next} last={step.n === steps.length} />
                ))}
              </ol>
            </details>
          );
        })}
      </div>
    </div>
  );
}
