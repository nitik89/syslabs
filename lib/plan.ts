/**
 * Interview plan: spread the next steps of the learning path over the days before an interview.
 * The plan is worked out once and saved, so finishing a step ticks it off without moving the others around.
 */
import { PATH, type PathStep } from "./path";

export interface InterviewPlan {
  /** Days are local calendar days, YYYY-MM-DD. */
  start: string;
  date: string;
  /** Study time per day the learner chose. */
  minutes: number;
  /** Step ids for each study day, first day first. The days after these, up to the interview, are for review. */
  days: string[][];
}

export const MINUTES_CHOICES = [30, 60, 120] as const;

/** Rough time for a step. Problems take much longer than lessons. */
const PROBLEM_MINUTES = { Easy: 15, Medium: 25, Hard: 40 };
export const stepMinutes = (s: PathStep): number => s.minutes ?? PROBLEM_MINUTES[s.difficulty ?? "Medium"];

const byId = new Map(PATH.map((s) => [s.id, s]));

/** Whole days from one day to another. Counted in UTC, so a clock change can't add or lose a day. */
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

/** Move a day forward (or back). */
export const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/**
 * Plan from today up to the day before the interview. About the last fifth (up to a week) is kept for review.
 * Steps stay in path order, so the plan and "your next step" always agree. If time is short, the path is cut
 * off where the days run out: the basics come first, and they matter most.
 */
export function makePlan(today: string, date: string, minutes: number, done: Set<string>): InterviewPlan {
  const left = Math.max(1, daysBetween(today, date));
  const review = left >= 3 ? Math.min(7, Math.max(1, Math.round(left / 5))) : 0;
  const studyDays = left - review;
  const todo = PATH.filter((s) => !done.has(s.id));
  const total = todo.reduce((sum, s) => sum + stepMinutes(s), 0);
  // With plenty of time, do less per day, but at least 20 minutes so the days aren't mostly empty.
  const perDay = Math.min(minutes, Math.max(20, total / studyDays));

  const days: string[][] = [];
  let before = 0; // minutes of work planned so far
  for (const s of todo) {
    const day = Math.floor(before / perDay);
    if (day >= studyDays) break;
    while (days.length <= day) days.push([]);
    days[day].push(s.id);
    before += stepMinutes(s);
  }
  return { start: today, date, minutes, days };
}

export interface PlanToday {
  /** "study": steps to do. "review": all steps are behind you or it's a free day. "today": the interview. "over": it has passed. */
  kind: "study" | "review" | "today" | "over";
  daysLeft: number;
  /** Today's steps, finished ones included. */
  steps: PathStep[];
  /** Unfinished steps from earlier days. */
  late: PathStep[];
  /** Planned steps, and how many are finished. */
  planned: number;
  finished: number;
}

/** What the plan says for one day. */
export function planFor(plan: InterviewPlan, today: string, done: Set<string>): PlanToday {
  const daysLeft = daysBetween(today, plan.date);
  const n = daysBetween(plan.start, today);
  // A step that was renamed or removed since the plan was made is skipped.
  const toSteps = (ids: string[]) => ids.map((id) => byId.get(id)).filter((s): s is PathStep => s !== undefined);
  const steps = toSteps(plan.days[n] ?? []);
  const late = toSteps(plan.days.slice(0, Math.max(0, n)).flat()).filter((s) => !done.has(s.id));
  const all = toSteps(plan.days.flat());
  const kind = daysLeft < 0 ? "over" : daysLeft === 0 ? "today" : steps.length + late.length > 0 ? "study" : "review";
  return { kind, daysLeft, steps, late, planned: all.length, finished: all.filter((s) => done.has(s.id)).length };
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Is this saved value really a plan? Used for backups and for data read from storage. */
export function isPlan(x: unknown): x is InterviewPlan {
  const p = x as InterviewPlan | null;
  return (
    typeof p === "object" && p !== null && DAY.test(p.start) && DAY.test(p.date) && Number.isFinite(p.minutes) &&
    Array.isArray(p.days) && p.days.every((d) => Array.isArray(d) && d.every((id) => typeof id === "string"))
  );
}
