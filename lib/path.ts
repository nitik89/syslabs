/**
 * The learning path as numbered steps. Every step is one of three things to do: read a lesson, fix a
 * broken system, or design one from scratch. Home, the path page, lessons and problems all use this
 * order, so "what do I do next?" has the same answer everywhere.
 */
import { ROADMAP } from "@/data/roadmap";
import { LESSONS } from "@/data/lessons";
import { CHALLENGES } from "@/data/challenges";
import { DESIGNS } from "@/data/designs";
import { REAL_WORLD_IDS } from "@/data/real-world";
import type { Challenge } from "@/lib/challenges/types";

export type StepKind = "read" | "fix" | "design";

export interface PathStep {
  id: string;
  kind: StepKind;
  title: string;
  summary: string;
  href: string;
  /** Index into ROADMAP. */
  stage: number;
  /** Position inside its stage, from 1. */
  n: number;
  /** Lessons only. */
  minutes?: number;
  /** Problems only. */
  difficulty?: Challenge["difficulty"];
  /** Lessons only: the problem that practises it. */
  practice?: string;
}

const lessons = new Map(LESSONS.map((l) => [l.id, l]));
const problems = new Map<string, Challenge>([...CHALLENGES, ...DESIGNS].map((c) => [c.id, c]));

/** A problem that starts from an empty canvas is a design, even though two of them live with the fix-it problems. */
export const problemKind = (c: Challenge): "fix" | "design" => (c.mode === "build" || c.startingDesign.graph.nodes.length === 0 ? "design" : "fix");

/** Problems based on a public outage, in the order of the Real world page. */
export const REAL_PROBLEMS = REAL_WORLD_IDS.map((id) => problems.get(id)!);
/** The two problem lists on the Practice pages. Real-world problems have their own page. */
export const FIX_PROBLEMS = CHALLENGES.filter((c) => problemKind(c) === "fix" && !c.realStory);
export const DESIGN_PROBLEMS = [...CHALLENGES.filter((c) => problemKind(c) === "design"), ...DESIGNS];

/** Look one id up as a lesson or a problem and describe it as a step. */
function toStep(id: string, stage: number, n: number): PathStep {
  const l = lessons.get(id);
  if (l) return { id, kind: "read", title: l.title, summary: l.summary, href: `/learn/${id}`, stage, n, minutes: l.minutes, practice: l.practice };
  const c = problems.get(id);
  if (!c) throw new Error(`Unknown step "${id}" in data/roadmap.ts`);
  return { id, kind: problemKind(c), title: c.title, summary: c.summary, href: `${c.mode === "build" ? "/build" : "/challenges"}/${id}`, stage, n, difficulty: c.difficulty };
}

/** Every step in order. */
export const PATH: PathStep[] = ROADMAP.flatMap((s, i) => s.steps.map((id, j) => toStep(id, i, j + 1)));

/** Ids of finished steps: solved problems, lessons marked as read, and lessons whose practice problem is solved. */
export function doneSteps(solved: Record<string, { passed: boolean }>, lessonsRead: string[]): Set<string> {
  const read = new Set(lessonsRead);
  return new Set(PATH.filter((s) => solved[s.id]?.passed || read.has(s.id) || (s.practice && solved[s.practice]?.passed)).map((s) => s.id));
}

/** The first unfinished step, or null when everything is done. */
export const nextStep = (done: Set<string>): PathStep | null => PATH.find((s) => !done.has(s.id)) ?? null;

/** The step right after this one, or null at the end of the path. */
export const stepAfter = (id: string): PathStep | null => PATH[PATH.findIndex((s) => s.id === id) + 1] ?? null;
