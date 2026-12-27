import { describe, expect, it } from "vitest";
import { LESSONS } from "@/data/lessons";
import { CHALLENGES } from "@/data/challenges";
import { DESIGNS } from "@/data/designs";
import { ROADMAP } from "@/data/roadmap";
import { DESIGN_PROBLEMS, FIX_PROBLEMS, PATH, REAL_PROBLEMS, doneSteps, nextStep, stepAfter } from "./path";

const passed = { passed: true };

describe("learning path", () => {
  it("has every lesson and problem exactly once, so no id is both", () => {
    const all = [...LESSONS, ...CHALLENGES, ...DESIGNS].map((x) => x.id);
    expect(new Set(all).size).toBe(all.length);
    expect(PATH.map((s) => s.id).sort()).toEqual(all.sort());
  });

  it("keeps each lesson in its own stage and ends every stage with a problem", () => {
    for (const s of PATH.filter((x) => x.kind === "read")) expect(ROADMAP[s.stage].id, s.id).toBe(LESSONS.find((l) => l.id === s.id)!.stage);
    for (const s of ROADMAP) expect(s.steps.at(-1)).toBe(s.problems.at(-1));
  });

  it("puts a lesson before its practice problem when both are in the same stage", () => {
    for (const s of PATH.filter((x) => x.kind === "read")) {
      const p = PATH.find((x) => x.id === s.practice)!;
      if (p.stage === s.stage) expect(p.n, s.id).toBeGreaterThan(s.n);
    }
  });

  it("starts a beginner with the first lesson, then moves one step at a time", () => {
    expect(nextStep(doneSteps({}, []))?.id).toBe("request-path");
    expect(nextStep(doneSteps({}, ["request-path"]))?.id).toBe("caching");
    expect(nextStep(doneSteps({}, ["request-path", "caching"]))?.id).toBe("overloaded-database");
    expect(stepAfter("overloaded-database")?.id).toBe("single-point-of-failure");
  });

  it("doesn't send someone back to a lesson whose practice problem they already solved", () => {
    const done = doneSteps({ "overloaded-database": passed, "single-point-of-failure": passed, "product-catalog": { passed: false } }, []);
    expect(nextStep(done)?.id).toBe("product-catalog");
  });

  it("lists every problem once: Fix, Real world or Design, and only broken systems in the first two", () => {
    const listed = [...FIX_PROBLEMS, ...REAL_PROBLEMS, ...DESIGN_PROBLEMS].map((c) => c.id);
    expect(listed.sort()).toEqual([...CHALLENGES, ...DESIGNS].map((c) => c.id).sort());
    expect([...FIX_PROBLEMS, ...REAL_PROBLEMS].every((c) => c.startingDesign.graph.nodes.length > 1)).toBe(true);
    expect(DESIGN_PROBLEMS.map((c) => c.id)).toContain("url-shortener");
  });

  it("tells the story behind every real-world problem, with a source, newest first", () => {
    for (const c of REAL_PROBLEMS) {
      expect(c.realStory!.what.length, c.id).toBeGreaterThan(1);
      expect(c.realStory!.source.url, c.id).toMatch(/^https:\/\//);
      expect(c.category, c.id).toContain(c.realStory!.date);
    }
    const years = REAL_PROBLEMS.map((c) => Number(c.realStory!.date.slice(-4)));
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  it("ends", () => {
    expect(nextStep(new Set(PATH.map((s) => s.id)))).toBeNull();
    expect(stepAfter(PATH.at(-1)!.id)).toBeNull();
  });
});
