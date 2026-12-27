"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Flame, HelpCircle, Menu, Moon, Sun, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHALLENGES } from "@/data/challenges";
import { DESIGNS } from "@/data/designs";
import { PROGRESS_EVENT, currentStreak, getRepo, levelOf, type ProgressState } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Logo } from "./logo";
import { CommandMenu } from "./command-menu";
import { UserMenu } from "@/components/auth/user-menu";
import { APP_VERSION, CREATOR } from "@/lib/version";
import { useTheme } from "./use-theme";
import { OPEN_TOUR_EVENT, SiteTour } from "./site-tour";
import { SECTIONS, isWorkspace, sectionOf } from "./nav";

const TOTAL = CHALLENGES.length + DESIGNS.length;

/** Progress for the level card and stats; refreshed on navigation and whenever an attempt is recorded. */
function useShellProgress(pathname: string): ProgressState | null {
  const [progress, setProgress] = useState<ProgressState | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      getRepo()
        .getProgress()
        .then((p) => !cancelled && setProgress(p), () => {});
    load();
    window.addEventListener(PROGRESS_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(PROGRESS_EVENT, load);
    };
  }, [pathname]);
  return progress;
}

/** The six sections. The full sidebar says what each one is for; the rail shows it in a tooltip. */
function NavLinks({ onNavigate, rail = false }: { onNavigate?: () => void; rail?: boolean }) {
  const here = sectionOf(usePathname());
  return (
    <nav aria-label="Main" className={cn("flex flex-col", rail ? "items-center gap-1.5" : "gap-1")}>
      {SECTIONS.map((item) => {
        const active = here === item;
        const Icon = item.icon;
        const link = (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={rail ? item.label : undefined}
            data-tour={`nav-${item.href}`}
            className={cn(
              "group relative flex items-center rounded-lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              rail ? "size-10 justify-center" : "gap-3 px-3 py-2.5",
              active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-white/[0.04] hover:text-sidebar-foreground",
            )}
          >
            <Icon className={cn("size-[18px] shrink-0", active && "text-brand-blue")} aria-hidden="true" />
            {!rail && (
              <span className="min-w-0">
                <span className="block text-[14px] font-medium leading-tight text-sidebar-foreground">{item.label}</span>
                <span className="mt-0.5 block text-[12px] leading-tight text-muted-foreground">{item.description}</span>
              </span>
            )}
          </Link>
        );
        return rail ? (
          <Tooltip key={item.href}>
            <TooltipTrigger render={link} />
            <TooltipContent side="right">
              {item.label}: {item.description.toLowerCase()}
            </TooltipContent>
          </Tooltip>
        ) : (
          link
        );
      })}
    </nav>
  );
}

/** The pages of the current section. Only on those pages themselves: a lesson or problem has its own way back. */
function SectionTabs() {
  const pathname = usePathname();
  const section = sectionOf(pathname);
  if (!section?.pages.some((p) => p.href === pathname)) return null;
  return (
    <nav aria-label={section.label} className="overflow-x-auto border-b border-border px-4 [scrollbar-width:none] md:px-8">
      <div className="flex w-max">
        {section.pages.map((p) => {
          const active = p.href === pathname;
          return (
            <Link
              key={p.href}
              href={p.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-11 items-center px-2.5 text-[14px] font-medium outline-none transition-colors focus-visible:bg-white/[0.05]",
                active
                  ? "text-foreground after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-blue"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {p.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function LevelCard({ progress, rail = false }: { progress: ProgressState | null; rail?: boolean }) {
  const xp = progress?.xp ?? 0;
  const { level, into, toNext } = levelOf(xp);
  const pct = Math.round((into / (into + toNext)) * 100);
  if (rail) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <Link
              href="/progress"
              aria-label={`Level ${level}, ${xp} XP`}
              className="flex size-10 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          }
        >
          L{level}
        </TooltipTrigger>
        <TooltipContent side="right">
          Level {level} · {xp.toLocaleString()} XP
        </TooltipContent>
      </Tooltip>
    );
  }
  return (
    <Link
      href="/progress"
      className="surface flex items-center gap-3 rounded-xl p-3 outline-none transition-colors hover:border-brand-blue/40 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-foreground">
        L{level}
      </span>
      <span className="min-w-0 flex-1 space-y-1.5">
        <span className="flex items-baseline justify-between text-xs">
          <span className="font-medium">Level {level}</span>
          <span className="tabular-nums text-muted-foreground">{xp.toLocaleString()} XP</span>
        </span>
        <span className="block h-1 overflow-hidden rounded-full bg-white/[0.07]">
          <span className="block h-full rounded-full bg-brand-blue" style={{ width: `${pct}%` }} />
        </span>
        <span className="block text-[11px] text-muted-foreground">{toNext} XP to level {level + 1}</span>
      </span>
    </Link>
  );
}

/** Always-visible stats: streak and problems solved. XP lives in the level card. */
function StatsBar({ progress, onHelp }: { progress: ProgressState | null; onHelp: () => void }) {
  const here = sectionOf(usePathname());
  const streak = progress ? currentStreak(progress.activeDays, new Date()) : 0;
  const solved = progress ? Object.values(progress.challenges).filter((r) => r.passed).length : 0;
  const chip = "flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] outline-none transition-colors hover:bg-white/[0.05] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
  const value = (v: string | number) => <span className="font-medium tabular-nums text-foreground">{progress ? v : "–"}</span>;
  return (
    <div className="flex h-12 items-center gap-2 border-b border-border bg-background px-3 sm:px-4 md:px-6">
      <span className="hidden shrink-0 text-[13px] font-medium text-foreground/90 lg:block">{here?.label ?? "SysLab"}</span>
      <span className="hidden h-4 w-px bg-border lg:block" aria-hidden="true" />
      <CommandMenu progress={progress} />
      <div className="ml-auto flex shrink-0 items-center gap-1 text-muted-foreground sm:gap-1.5" aria-label="Your stats" data-tour="stats">
        <Link href="/progress" className={chip} title="Days in a row you've run a simulation">
          <Flame className={cn("size-3.5", streak > 0 ? "text-status-warn" : "")} aria-hidden="true" />
          {value(streak)} <span className="hidden xl:inline">day streak</span>
        </Link>
        <Link href="/progress" className={chip} title="Problems solved">
          <Trophy className="size-3.5" aria-hidden="true" />
          {value(solved)}
          <span className="max-sm:hidden">/ {TOTAL}</span>
          <span className="hidden xl:inline">solved</span>
        </Link>
        <button
          type="button"
          onClick={onHelp}
          aria-label="Take the tour"
          title="Take the tour"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HelpCircle className="size-3.5" aria-hidden="true" />
        </button>
        <ThemeToggle />
        <UserMenu />
      </div>
    </div>
  );
}

/** Sun/moon button in the top bar: switches between light and dark, remembered in this browser. */
function ThemeToggle() {
  const { theme, setChoice } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setChoice(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {theme === "dark" ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
    </button>
  );
}

/** The six sections as a thumb-reachable tab bar on phones. */
function BottomNav() {
  const here = sectionOf(usePathname());
  return (
    <nav
      aria-label="Main sections"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sidebar-border bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-6">
        {SECTIONS.map((item) => {
          const active = here === item;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                data-tour={`nav-${item.href}`}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none transition-colors focus-visible:bg-white/[0.06]",
                  active ? "text-brand-blue" : "text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-brand-blue/15")}>
                  <Icon className="size-[19px]" aria-hidden="true" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const rail = isWorkspace(pathname);
  // A mock interview is timed: search and stats make way for the canvas.
  const interviewing = pathname.startsWith("/interview/");
  const progress = useShellProgress(pathname);
  // The site tour opens only when asked for: the ? button here, or "Take the tour" on the landing page.
  const [siteTour, setSiteTour] = useState(false);
  useEffect(() => {
    const open = () => setSiteTour(true);
    window.addEventListener(OPEN_TOUR_EVENT, open);
    return () => window.removeEventListener(OPEN_TOUR_EVENT, open);
  }, []);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      {/* Icon rail: on design canvases at any width, and on tablets (md) for every page. */}
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh w-16 shrink-0 flex-col items-center gap-4 border-r border-sidebar-border bg-sidebar px-2 py-4 md:flex",
          !rail && "lg:hidden",
        )}
      >
        <div className="pb-2">
          <Logo compact />
        </div>
        <NavLinks rail />
        <div className="mt-auto">
          <LevelCard progress={progress} rail />
        </div>
      </aside>

      {/* Full sidebar on browsing pages from lg up. */}
      <aside className={cn("sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-2 border-r border-sidebar-border bg-sidebar p-4", !rail && "lg:flex")}>
        <div className="px-2 pb-2 pt-1">
          <Logo />
        </div>
        <NavLinks />
        <div className="mt-auto space-y-3">
          <LevelCard progress={progress} />
          <div className="px-1 text-[12px] leading-relaxed text-muted-foreground">
            <p>All metrics are simulated.</p>
            <p>
              v{APP_VERSION}, built by <span className="text-foreground">{CREATOR}</span>
            </p>
            <p className="mt-1.5 flex gap-3">
              <Link href="/privacy" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-foreground">
                Terms
              </Link>
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 md:hidden">
          <Logo />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open navigation" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 gap-2 bg-sidebar p-4">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="px-2 pb-2 pt-1">
                <Logo />
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
              <div className="mt-auto space-y-3">
                <LevelCard progress={progress} />
                <p className="px-1 text-[12px] text-muted-foreground">
                  v{APP_VERSION}, built by <span className="text-muted-foreground">{CREATOR}</span>
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        {!interviewing && (
          <div className="sticky top-0 z-30 max-md:top-14">
            <StatsBar progress={progress} onHelp={() => setSiteTour(true)} />
          </div>
        )}

        <main id="main" className={cn("flex min-w-0 flex-1 flex-col", !rail && "max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]")}>
          <SectionTabs />
          {children}
        </main>
        {!rail && <BottomNav />}
        <SiteTour open={siteTour} onClose={() => setSiteTour(false)} />
      </div>
    </div>
  );
}
