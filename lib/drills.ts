/**
 * Estimation drills: short "roughly how many?" questions with fresh numbers every time.
 * An answer counts when it's within a factor of 2, because that's all an estimate is for.
 */

/** One finished round of questions. */
export interface DrillRound {
  at: string;
  right: number;
  total: number;
}

export interface Drill {
  id: string;
  question: string;
  answer: number;
  /** What the number counts, e.g. "requests per second". */
  unit: string;
  /** The working, one line per step. */
  steps: string[];
}

export const ROUND_SIZE = 5;

const DAY = 100_000; // 86,400 seconds, rounded the way you would in your head
const pick = <T>(xs: readonly T[], rand: () => number): T => xs[Math.min(xs.length - 1, Math.floor(rand() * xs.length))];

/** 1200000 → "1.2 million": numbers written the way people say them. */
export function say(n: number): string {
  const short = (x: number) => String(Number(x.toPrecision(2)));
  if (n >= 1e9) return `${short(n / 1e9)} billion`;
  if (n >= 1e6) return `${short(n / 1e6)} million`;
  if (n >= 1000) return Math.round(Number(n.toPrecision(2))).toLocaleString("en-US");
  return short(n);
}

type Template = (rand: () => number) => Omit<Drill, "id">;

/** Each template makes one kind of question. */
const TEMPLATES: Record<string, Template> = {
  "average-rate": (rand) => {
    const users = pick([1, 2, 5, 10, 20, 50], rand) * 1e6;
    const each = pick([2, 5, 10, 20], rand);
    return {
      question: `${say(users)} people each open ${each} pages a day. How many requests per second is that on average?`,
      answer: (users * each) / 86_400,
      unit: "requests per second",
      steps: [`${say(users)} × ${each} = ${say(users * each)} requests a day`, "A day has 86,400 seconds: call it 100,000", `${say(users * each)} ÷ 100,000 ≈ ${say((users * each) / DAY)} a second`],
    };
  },
  "peak-rate": (rand) => {
    const daily = pick([50, 100, 200, 500], rand) * 1e6;
    const peak = pick([3, 5, 10], rand);
    return {
      question: `An app gets ${say(daily)} requests a day. The busiest moment is ${peak} times the average. How many requests per second at the peak?`,
      answer: (daily / 86_400) * peak,
      unit: "requests per second",
      steps: [`${say(daily)} ÷ 100,000 seconds ≈ ${say(daily / DAY)} a second on average`, `${say(daily / DAY)} × ${peak} ≈ ${say((daily / DAY) * peak)} a second at the peak`],
    };
  },
  servers: (rand) => {
    const peak = pick([6, 12, 24, 40], rand) * 1000;
    const each = pick([500, 1000, 1500], rand);
    const need = Math.ceil(peak / (each * 0.8));
    return {
      question: `The peak is ${say(peak)} requests per second. One server handles ${say(each)}, and you want 20% to spare. How many servers?`,
      answer: need,
      unit: "servers",
      steps: [`With 20% to spare, plan on ${say(each * 0.8)} per server`, `${say(peak)} ÷ ${say(each * 0.8)} ≈ ${need} servers`],
    };
  },
  "storage-year": (rand) => {
    const perDay = pick([1, 2, 5, 10], rand) * 1e6;
    const kb = pick([100, 200, 500], rand);
    const tb = (perDay * kb * 365) / 1e9;
    const gbDay = (perDay * kb) / 1e6;
    return {
      question: `People upload ${say(perDay)} photos a day, about ${kb} KB each. How many terabytes (TB) of storage do you need for a year?`,
      answer: tb,
      unit: "TB",
      steps: [`${say(perDay)} × ${kb} KB = ${say(gbDay)} GB a day`, `× 365 days: call it 400, so about ${say(gbDay * 400)} GB`, `÷ 1,000 ≈ ${say((gbDay * 400) / 1000)} TB a year`],
    };
  },
  bandwidth: (rand) => {
    const rps = pick([500, 1000, 2000, 5000], rand);
    const kb = pick([50, 100, 200, 500], rand);
    return {
      question: `You serve ${say(rps)} images per second, about ${kb} KB each. How many megabytes (MB) per second leave your servers?`,
      answer: (rps * kb) / 1000,
      unit: "MB per second",
      steps: [`${say(rps)} × ${kb} KB = ${say(rps * kb)} KB per second`, `÷ 1,000 = ${say((rps * kb) / 1000)} MB per second`],
    };
  },
  "cache-misses": (rand) => {
    const reads = pick([5, 10, 20, 50], rand) * 1000;
    const hit = pick([80, 90, 95], rand);
    return {
      question: `${say(reads)} reads per second go through a cache that answers ${hit}% of them. How many still reach the database each second?`,
      answer: (reads * (100 - hit)) / 100,
      unit: "reads per second",
      steps: [`The cache answers ${hit}%, so ${100 - hit}% are left`, `${say(reads)} × ${(100 - hit) / 100} = ${say((reads * (100 - hit)) / 100)} reads per second`],
    };
  },
  "cache-size": (rand) => {
    const items = pick([10, 50, 100, 200], rand) * 1e6;
    const kb = pick([1, 2, 5], rand);
    return {
      question: `You have ${say(items)} products of about ${kb} KB each, and want the most popular 20% in memory. How many gigabytes (GB) of cache?`,
      answer: (items * 0.2 * kb) / 1e6,
      unit: "GB",
      steps: [`20% of ${say(items)} = ${say(items * 0.2)} products`, `× ${kb} KB = ${say((items * 0.2 * kb) / 1e6)} GB`],
    };
  },
  downtime: (rand) => {
    const [text, share] = pick([["99%", 0.01], ["99.9%", 0.001], ["99.99%", 0.0001]] as const, rand);
    return {
      question: `You promise to be up ${text} of the time. How many minutes may you be down in a 30-day month?`,
      answer: 43_200 * share,
      unit: "minutes",
      steps: ["30 days × 24 hours × 60 = 43,200 minutes", `${say(share * 100)}% of that ≈ ${say(43_200 * share)} minutes`],
    };
  },
};

/** A round of different questions. `rand` returns 0 to 1, like Math.random (tests pass a fixed one). */
export function makeRound(rand: () => number, size = ROUND_SIZE): Drill[] {
  const ids = Object.keys(TEMPLATES);
  const round: Drill[] = [];
  while (round.length < size && ids.length > 0) {
    const [id] = ids.splice(Math.min(ids.length - 1, Math.floor(rand() * ids.length)), 1);
    round.push({ id, ...TEMPLATES[id](rand) });
  }
  return round;
}

/** Read what someone typed: "1,200", "1.2k", "3 million", "2m". Null when it isn't a number above zero. */
export function parseGuess(text: string): number | null {
  const m = text.trim().toLowerCase().replace(/,/g, "").match(/^(\d+(?:\.\d+)?|\.\d+)\s*(k|thousand|m|million|b|billion)?$/);
  if (!m) return null;
  const times = { k: 1e3, t: 1e3, m: 1e6, b: 1e9 }[m[2]?.[0] ?? ""] ?? 1; // first letter: "thousand" → t
  const n = Number(m[1]) * times;
  return n > 0 ? n : null;
}

/** Close enough: no more than twice the answer, and no less than half of it. */
export const isClose = (guess: number, answer: number): boolean => guess >= answer / 2 && guess <= answer * 2;

/** How far off a wrong guess is, in words. */
export function howFar(guess: number, answer: number): string {
  const times = guess > answer ? guess / answer : answer / guess;
  return `about ${say(Math.round(times))} times too ${guess > answer ? "high" : "low"}`;
}
