import { describe, expect, it } from "vitest";
import { PATH, nextStep } from "./path";
import { addDays, daysBetween, isPlan, makePlan, planFor, stepMinutes } from "./plan";

const none = new Set<string>();
const minutesOf = (ids: string[]) => ids.reduce((sum, id) => sum + stepMinutes(PATH.find((s) => s.id === id)!), 0);

describe("interview plan", () => {
  it("counts days across months, years and clock changes", () => {
    expect(daysBetween("2026-12-27", "2027-01-03")).toBe(7);
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("keeps the path's order, starts at the next step and leaves days for review", () => {
    for (const left of [1, 2, 3, 7, 14, 30, 90, 400]) {
      const plan = makePlan("2027-01-01", addDays("2027-01-01", left), 60, none);
      const ids = plan.days.flat();
      expect(ids).toEqual(PATH.slice(0, ids.length).map((s) => s.id));
      expect(ids[0]).toBe(nextStep(none)!.id);
      expect(plan.days.length).toBeLessThanOrEqual(left >= 3 ? left - 1 : left);
      expect(isPlan(plan)).toBe(true);
    }
  });

  it("fits the time per day: at most one step runs over", () => {
    for (const minutes of [30, 60, 120]) {
      const plan = makePlan("2027-01-01", "2027-01-15", minutes, none);
      plan.days.forEach((d, i) => expect(minutesOf(plan.days.slice(0, i + 1).flat()), `day ${i + 1}`).toBeLessThan((i + 1) * minutes + 40));
    }
  });

  it("covers the whole path when there is time, and only the start when there isn't", () => {
    expect(makePlan("2027-01-01", "2027-04-01", 60, none).days.flat()).toHaveLength(PATH.length);
    const short = makePlan("2027-01-01", "2027-01-04", 30, none).days.flat();
    expect(short.length).toBeGreaterThan(0);
    expect(short.length).toBeLessThan(15);
  });

  it("doesn't move today's steps when one is finished, and lists what was missed", () => {
    const plan = makePlan("2027-01-01", "2027-01-15", 60, none);
    const first = plan.days[0];
    expect(planFor(plan, "2027-01-01", new Set([first[0]])).steps.map((s) => s.id)).toEqual(first);
    const day2 = planFor(plan, "2027-01-02", new Set([first[0]]));
    expect(day2.late.map((s) => s.id)).toEqual(first.slice(1));
    expect(day2).toMatchObject({ kind: "study", daysLeft: 13, finished: 1 });
  });

  it("moves on to review, the interview day and after", () => {
    const plan = makePlan("2027-01-01", "2027-01-15", 60, none);
    const all = new Set(plan.days.flat());
    expect(planFor(plan, "2027-01-14", all).kind).toBe("review");
    expect(planFor(plan, "2027-01-14", none).kind).toBe("study"); // still behind
    expect(planFor(plan, "2027-01-15", all).kind).toBe("today");
    expect(planFor(plan, "2027-01-16", all).kind).toBe("over");
  });

  it("works when everything is already done, and ignores steps that no longer exist", () => {
    const everything = new Set(PATH.map((s) => s.id));
    const plan = makePlan("2027-01-01", "2027-01-05", 60, everything);
    expect(plan.days).toEqual([]);
    expect(planFor(plan, "2027-01-01", everything).kind).toBe("review");
    expect(planFor({ ...plan, days: [["gone", "caching"]] }, "2027-01-01", none).steps.map((s) => s.id)).toEqual(["caching"]);
  });

  it("rejects things that aren't plans", () => {
    for (const x of [null, 5, {}, { start: "x", date: "2027-01-01", minutes: 60, days: [] }, { start: "2027-01-01", date: "2027-01-02", minutes: 60, days: [[1]] }]) expect(isPlan(x)).toBe(false);
  });
});
