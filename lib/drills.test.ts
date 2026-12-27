import { describe, expect, it } from "vitest";
import { ROUND_SIZE, howFar, isClose, makeRound, parseGuess, say } from "./drills";

/** Small repeatable random generator, so a failure can be reproduced. */
function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

describe("estimation drills", () => {
  it("makes a round of different questions with sensible answers", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const round = makeRound(seeded(seed));
      expect(round).toHaveLength(ROUND_SIZE);
      expect(new Set(round.map((d) => d.id)).size).toBe(ROUND_SIZE);
      for (const d of round) {
        expect(d.answer, d.question).toBeGreaterThan(0);
        expect(d.question).not.toMatch(/NaN|undefined|Infinity/);
        expect(d.steps.join()).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it("shows working that ends on a number it would accept itself", () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const d of makeRound(seeded(seed), 8)) {
        const m = d.steps.at(-1)!.match(/[=≈] ([\d.,]+(?: (?:million|billion))?)/)!;
        const shown = parseGuess(m[1])!;
        // The rounded working must land well inside "close enough", not just at its edge.
        expect(shown / d.answer, `${d.question} → ${d.steps.at(-1)}`).toBeGreaterThan(0.8);
        expect(shown / d.answer, `${d.question} → ${d.steps.at(-1)}`).toBeLessThan(1.25);
      }
    }
  });

  it("reads numbers the way people type them", () => {
    expect(["1,200", "1.2k", "3 million", "2M", " 5 thousand ", ".5"].map(parseGuess)).toEqual([1200, 1200, 3e6, 2e6, 5000, 0.5]);
    expect(["", "abc", "0", "-5", "1 2", "1e999", "5 apples"].map(parseGuess)).toEqual(Array(7).fill(null));
  });

  it("accepts anything within a factor of two and says how far off the rest is", () => {
    expect([50, 100, 200].every((g) => isClose(g, 100))).toBe(true);
    expect([49, 201].some((g) => isClose(g, 100))).toBe(false);
    expect(howFar(1000, 100)).toBe("about 10 times too high");
    expect(howFar(10, 100)).toBe("about 10 times too low");
    expect(say(1_200_000)).toBe("1.2 million");
  });
});
