/** How the three kinds of step look and read everywhere: Home, the path, lessons and problem lists. */
import { Blocks, BookOpen, Wrench, type LucideIcon } from "lucide-react";
import type { StepKind } from "@/lib/path";
import { cn } from "@/lib/utils";

export const STEP_KIND: Record<StepKind, { label: string; icon: LucideIcon; tile: string; start: string }> = {
  read: { label: "Read", icon: BookOpen, tile: "bg-brand-cyan", start: "Read the lesson" },
  fix: { label: "Fix", icon: Wrench, tile: "bg-brand-violet", start: "Start fixing" },
  design: { label: "Design", icon: Blocks, tile: "bg-brand-pink", start: "Start designing" },
};

/** A small solid tile with the step's icon. The word always sits next to it, so colour is never the only clue. */
export function StepTile({ kind, className }: { kind: StepKind; className?: string }) {
  const { icon: Icon, tile } = STEP_KIND[kind];
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md text-on-accent", tile, className)}>
      <Icon className="size-[15px]" aria-hidden="true" />
    </span>
  );
}
