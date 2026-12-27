/**
 * Where everything lives. Six sections in the menu; pages that belong together are tabs inside their section.
 * The same six are the sidebar on desktop and the bottom bar on phones.
 */
import { REAL_WORLD_IDS } from "@/data/real-world";
import {
  Blocks,
  BookMarked,
  BookOpen,
  Calculator,
  Crown,
  FlaskConical,
  GraduationCap,
  House,
  Layers,
  Newspaper,
  Route,
  Timer,
  TrendingUp,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type Href = "/" | "/roadmap" | "/learn" | "/review" | "/cheat-sheet" | "/challenges" | "/build" | "/interview" | "/drills" | "/real-world" | "/lab" | "/progress" | "/leaderboard";

export type NavPage = { href: Href; label: string; description: string; icon: LucideIcon };
export type NavSection = NavPage & {
  /** Tabs shown at the top of each page in the section, first one = the section's own link. Empty: a single page. */
  pages: NavPage[];
};

export const SECTIONS: NavSection[] = [
  { href: "/", label: "Home", description: "Your next step", icon: House, pages: [] },
  {
    href: "/roadmap",
    label: "Learn",
    description: "One step at a time",
    icon: GraduationCap,
    pages: [
      { href: "/roadmap", label: "Learning path", description: "Lessons and problems in order", icon: Route },
      { href: "/learn", label: "All lessons", description: "Look up any idea", icon: BookOpen },
      { href: "/review", label: "Flashcards", description: "Remember what you read", icon: Layers },
      { href: "/cheat-sheet", label: "Cheat sheet", description: "Words, numbers and formulas", icon: BookMarked },
    ],
  },
  {
    href: "/challenges",
    label: "Practice",
    description: "Pick any problem",
    icon: Wrench,
    pages: [
      { href: "/challenges", label: "Fix a system", description: "Find out why it's failing", icon: Wrench },
      { href: "/build", label: "Design a system", description: "Start from a blank canvas", icon: Blocks },
      { href: "/interview", label: "Mock interviews", description: "45 minutes against the clock", icon: Timer },
      { href: "/drills", label: "Estimation drills", description: "Five quick number questions", icon: Calculator },
    ],
  },
  { href: "/real-world", label: "Real world", description: "Fix public outages", icon: Newspaper, pages: [] },
  { href: "/lab", label: "Lab", description: "Try your own ideas", icon: FlaskConical, pages: [] },
  {
    href: "/progress",
    label: "Progress",
    description: "Scores and saved designs",
    icon: TrendingUp,
    pages: [
      { href: "/progress", label: "Your progress", description: "Scores, streak and saved designs", icon: TrendingUp },
      { href: "/leaderboard", label: "Leaderboard", description: "Top learners by XP", icon: Crown },
    ],
  },
];

/** Every page once, for search. */
export const NAV_PAGES: NavPage[] = SECTIONS.flatMap((s) => (s.pages.length ? s.pages : [s]));

const isUnder = (pathname: string, href: Href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

/** The section a page belongs to, including pages below its tabs (a lesson is under Learn). */
export function sectionOf(pathname: string): NavSection | undefined {
  // Real-world problems open at /challenges/<id> like any other, but belong to their own section.
  if (REAL_WORLD_IDS.some((id) => pathname === `/challenges/${id}`)) return SECTIONS.find((s) => s.href === "/real-world");
  return SECTIONS.find((s) => isUnder(pathname, s.href) || s.pages.some((p) => isUnder(pathname, p.href)));
}

/** Pages that are a full-bleed design canvas: the sidebar collapses to an icon rail there. */
export function isWorkspace(pathname: string): boolean {
  return pathname === "/lab" || /^\/(challenges|build|interview)\/[^/]+$/.test(pathname);
}
