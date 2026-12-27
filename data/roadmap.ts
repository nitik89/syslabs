/**
 * The learning path: every lesson and every problem in one order, split into six stages.
 * lib/path.ts turns it into numbered steps for the pages.
 */
import { LESSONS } from "./lessons";

export interface Stage {
  id: string;
  title: string;
  blurb: string;
  tags: string[];
  /** Lesson and problem ids, in the order a beginner should do them. A lesson comes just before the problem that needs it. */
  steps: string[];
  /** Just the problem ids from `steps`, in the same order. The last one is the stage's checkpoint. */
  problems: string[];
}

const STAGES: Omit<Stage, "problems">[] = [
  {
    id: "foundations",
    title: "Foundations",
    blurb: "How a request travels, why databases get overloaded, and how to survive losing a server.",
    tags: ["Request path", "Caching", "Backup servers"],
    steps: [
      "request-path", "caching", "overloaded-database", "single-point-of-failure", "product-catalog", "search-autocomplete",
      "blob-storage", "pastebin", "estimation", "url-shortener",
    ],
  },
  {
    id: "data",
    title: "Bigger databases",
    blurb: "What to do when the database is the slow part: find data faster, share the work, and spend only where it helps.",
    tags: ["Indexes", "Copies and splits", "Cost"],
    steps: [
      "indexes", "missing-index", "storage-engines", "replication-sharding", "write-storm", "consistency", "cache-that-didnt-help", "cache-that-kept-forgetting", "login-shares-a-database",
      "consistent-hashing", "search-indexes", "cloud-bill-shock",
    ],
  },
  {
    id: "traffic",
    title: "Traffic spikes",
    blurb: "Stay up when everyone arrives at once: guard the front door, serve files nearby, and queue slow work for later.",
    tags: ["Rate limits", "CDNs", "Queues"],
    steps: [
      "gateways-rate-limits", "choked-front-door", "api-design", "api-rate-limiter", "cdn-edge", "image-heavy-homepage", "ad-that-worked-too-well", "queues",
      "backpressure", "inbox-never-drains", "backlog-after-the-fix", "job-scheduler", "pubsub", "email-newsletter", "web-crawler", "realtime", "live-comments",
      "log-pipeline", "photo-sharing-launch", "flash-sale-checkout",
    ],
  },
  {
    id: "coordination",
    title: "Keeping data correct",
    blurb: "Two people, one seat: stop servers from overwriting each other, and keep going when some of them fail.",
    tags: ["Locks", "Majority votes", "Hot keys"],
    steps: [
      "locks", "double-booked-seats", "meeting-scheduler", "leader-election", "quorum", "lost-quorum", "hot-keys", "like-counter",
      "sagas-outbox", "order-saga", "digital-wallet", "live-scoreboard", "concert-ticket-drop",
    ],
  },
  {
    id: "products",
    title: "Whole products",
    blurb: "Put it together: design real apps from a blank canvas, starting from what they must do.",
    tags: ["Shopping", "Chat", "Video"],
    steps: [
      "requirements", "shopping-app", "leaderboard", "chat-app", "notification-system", "video-streaming", "metrics-dashboard",
      "hotel-booking", "geo-indexing", "nearby-places", "fifty-times-the-players", "image-hosting", "news-aggregator", "food-delivery", "online-judge",
    ],
  },
  {
    id: "advanced",
    title: "Advanced",
    blurb: "The hard ones: huge feeds, live collaboration, payments and AI.",
    tags: ["Feeds", "Payments", "AI"],
    steps: [
      "fan-out", "social-feed", "short-video-feed", "observability", "first-monday-back", "helper-that-broke-everything", "top-k-trending", "file-storage", "collaborative-docs", "ride-hailing",
      "bloom-filters", "ad-click-aggregator", "key-value-store", "multi-region", "stock-ticker", "idempotency", "security", "payments",
      "ai-chatbot",
    ],
  },
];

const lessonIds = new Set(LESSONS.map((l) => l.id));

export const ROADMAP: Stage[] = STAGES.map((s) => ({ ...s, problems: s.steps.filter((id) => !lessonIds.has(id)) }));
