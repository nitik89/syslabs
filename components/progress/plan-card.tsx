"use client";

/**
 * Interview plan on Home. Without a plan: one quiet row that opens a small form. With one: days left and
 * today's steps. The planning itself is in lib/plan.ts.
 */
import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { PATH, type PathStep } from "@/lib/path";
import { MINUTES_CHOICES, addDays, daysBetween, makePlan, planFor, stepMinutes, type InterviewPlan } from "@/lib/plan";
import { getRepo, localDay } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STEP_KIND } from "@/components/roadmap/step-kind";

const MINUTES_LABEL: Record<number, string> = { 30: "30 minutes", 60: "1 hour", 120: "2 hours" };

/** "2027-01-15" → "Friday, January 15" */
const dayName = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

export function PlanCard({ initial, done, today: now }: { initial: InterviewPlan | null; done: Set<string>; today: Date }) {
  const today = localDay(now);
  const [plan, setPlan] = useState(initial);
  const [editing, setEditing] = useState(false);

  /** Save (or remove, with null) and show the result. */
  const save = async (p: InterviewPlan | null) => {
    try {
      await getRepo().setPlan(p);
      setPlan(p);
      setEditing(false);
    } catch {
      toast.error("Couldn't save the plan. Your browser may be blocking storage.");
    }
  };

  if (editing) return <PlanForm plan={plan} today={today} onSave={(date, minutes) => void save(makePlan(today, date, minutes, done))} onCancel={() => setEditing(false)} />;

  if (!plan) {
    return (
      <section className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border px-5 py-4" aria-label="Interview plan">
        <CalendarDays className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="min-w-52 flex-1 text-[15px]">
          <span className="font-semibold">Interview coming up?</span> <span className="text-muted-foreground">Get a plan for each day until then.</span>
        </p>
        <Button variant="outline" onClick={() => setEditing(true)}>
          Make a plan
        </Button>
      </section>
    );
  }

  const t = planFor(plan, today, done);
  const planned = new Set(plan.days.flat());
  const leftOut = PATH.filter((s) => !done.has(s.id) && !planned.has(s.id)).length;
  const title =
    t.kind === "over" ? "Your interview date has passed" : t.kind === "today" ? "Your interview is today" : t.daysLeft === 1 ? "Your interview is tomorrow" : `${t.daysLeft} days until your interview`;

  return (
    <section className="surface space-y-5 rounded-2xl p-5 md:p-6" aria-labelledby="plan-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 id="plan-title" className="text-[17px] font-semibold tracking-tight">
            {title}
          </h2>
          <p className="text-[14px] text-muted-foreground">
            {dayName(plan.date)}. {t.finished} of {t.planned} planned steps done.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            {t.kind === "over" ? "New date" : "Change"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void save(null)}>
            Remove plan
          </Button>
        </div>
      </div>

      {t.kind === "today" && <p className="text-[15px]">Nothing new today. Skim the <TextLink href="/cheat-sheet">cheat sheet</TextLink> if it helps. Good luck!</p>}

      {t.kind === "review" &&
        (t.daysLeft === 1 ? (
          <p className="text-[15px] leading-relaxed">
            Keep today light: read the <TextLink href="/cheat-sheet">cheat sheet</TextLink>, go through your <TextLink href="/review">flashcards</TextLink>, and stop there.
          </p>
        ) : (
          <p className="text-[15px] leading-relaxed">
            Today is for review. Do a <TextLink href="/interview">mock interview</TextLink>, or a round of <TextLink href="/drills">estimation drills</TextLink> and your{" "}
            <TextLink href="/review">flashcards</TextLink>.
          </p>
        ))}

      {t.kind === "study" && t.steps.length > 0 && <StepList title="Today" steps={t.steps} done={done} />}
      {t.kind === "study" && t.late.length > 0 && (
        <div className="space-y-3">
          <StepList title="Left from earlier days" steps={t.late.slice(0, 3)} done={done} />
          <div className="flex flex-wrap items-center gap-3 text-[14px] text-muted-foreground">
            {t.late.length > 3 && <span>and {t.late.length - 3} more.</span>}
            <Button variant="outline" size="sm" onClick={() => void save(makePlan(today, plan.date, plan.minutes, done))}>
              Plan again from today
            </Button>
          </div>
        </div>
      )}

      {t.kind === "study" && leftOut > 0 && (
        <p className="text-[13px] text-muted-foreground">
          {leftOut} later {leftOut === 1 ? "step doesn't" : "steps don't"} fit before your interview. The plan covers the basics first.
        </p>
      )}
    </section>
  );
}

/** Two questions: when is it, and how long can you study each day? */
function PlanForm({ plan, today, onSave, onCancel }: { plan: InterviewPlan | null; today: string; onSave: (date: string, minutes: number) => void; onCancel: () => void }) {
  // An old plan's date can't be used again, so start empty then.
  const [date, setDate] = useState(plan && plan.date > today ? plan.date : "");
  const [minutes, setMinutes] = useState(plan?.minutes ?? 60);
  return (
    <form
      className="surface space-y-4 rounded-2xl p-5 md:p-6"
      aria-label="Interview plan"
      onSubmit={(e) => {
        e.preventDefault();
        const days = daysBetween(today, date); // NaN when empty, which fails both checks
        if (days >= 1 && days <= 365) onSave(date, minutes);
      }}
    >
      <h2 className="text-[17px] font-semibold tracking-tight">Plan for your interview</h2>
      <div className="flex flex-wrap gap-4">
        <label className="space-y-1.5 text-[14px]">
          <span className="block text-muted-foreground">Interview date</span>
          {/* The browser checks the range and explains it when the date is too early or too late. */}
          <Input type="date" required autoFocus min={addDays(today, 1)} max={addDays(today, 365)} value={date} onChange={(e) => setDate(e.target.value)} className="h-10 w-48" />
        </label>
        <label className="space-y-1.5 text-[14px]">
          <span className="block text-muted-foreground">Time per day</span>
          <select
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="block h-10 w-48 rounded-lg border border-input bg-background px-2.5 text-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {MINUTES_CHOICES.map((m) => (
              <option key={m} value={m}>
                {MINUTES_LABEL[m]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="max-w-xl text-[13px] leading-relaxed text-muted-foreground">
        You get the next steps of the learning path, split over your days. The last days are kept for review.
      </p>
      <div className="flex gap-2">
        <Button type="submit">Make the plan</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function StepList({ title, steps, done }: { title: string; steps: PathStep[]; done: Set<string> }) {
  return (
    <div className="space-y-2">
      <h3 className="text-[14px] font-medium">{title}</h3>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {steps.map((s) => (
          <li key={s.id}>
            <Link href={s.href as "/"} className="flex items-center gap-3 px-3.5 py-2.5 text-[14px] outline-none hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-ring">
              {done.has(s.id) ? <CheckCircle2 className="size-4 shrink-0 text-status-ok" aria-label="Done" /> : <Circle className="size-4 shrink-0 text-muted-foreground" aria-label="Not done" />}
              <span className="min-w-0 flex-1 truncate">
                {STEP_KIND[s.kind].label}: {s.title}
              </span>
              <span className="shrink-0 text-[13px] text-muted-foreground">{stepMinutes(s)} min</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextLink({ href, children }: { href: "/cheat-sheet" | "/review" | "/interview" | "/drills"; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-brand-blue underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}
