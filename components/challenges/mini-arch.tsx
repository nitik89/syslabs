import { CATALOG, type SimGraph } from "@/lib/sim";
import type { DesignDoc } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { KindIcon } from "@/components/lab/kind-icon";

/**
 * A small, static picture of a design: component icons where they sit on the canvas, joined by their links.
 * Rows are spaced evenly instead of to scale, so icons don't cover each other in a short card.
 */
export function MiniArch({
  graph,
  positions,
  className,
  labels = false,
}: {
  graph: SimGraph;
  positions: DesignDoc["positions"];
  className?: string;
  labels?: boolean;
}) {
  // Canvas positions are a node's top-left corner; use its centre.
  // Without labels, parts that aren't linked to anything (monitoring) are left out: a lone icon says nothing here.
  const linked = new Set(graph.edges.flatMap((e) => [e.source, e.target]));
  const nodes = labels || linked.size === 0 ? graph.nodes : graph.nodes.filter((n) => linked.has(n.id));
  const pts = nodes.map((n) => ({ id: n.id, x: (positions[n.id]?.x ?? 0) + 94, y: (positions[n.id]?.y ?? 0) + 30 }));
  const xs = pts.map((p) => p.x);
  const rows = [...new Set(pts.map((p) => p.y))].sort((a, b) => a - b);
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const at = new Map(
    pts.map((p) => [p.id, { x: maxX === minX ? 50 : ((p.x - minX) / (maxX - minX)) * 100, y: rows.length === 1 ? 50 : (rows.indexOf(p.y) / (rows.length - 1)) * 100 }]),
  );

  if (graph.nodes.length <= 1) {
    // Blank canvas (build problems): users, then the part you design.
    const first = graph.nodes[0];
    return (
      <div className={cn("flex items-center justify-center gap-3", className)} aria-hidden="true">
        {first && <KindIcon kind={first.kind} size="lg" />}
        <span className="h-px w-10 bg-white/25" />
        <span className="flex h-8 items-center rounded-lg border border-dashed border-white/25 px-3 text-[12px] text-muted-foreground">
          Your design
        </span>
      </div>
    );
  }

  return (
    <div className={cn("relative", className)} aria-hidden="true">
      <div className="absolute inset-x-8 inset-y-6">
        <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
          {graph.edges.map((e) => {
            const a = at.get(e.source);
            const b = at.get(e.target);
            if (!a || !b) return null;
            return <line key={e.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} style={{ stroke: "color-mix(in oklch, var(--ink) 28%, transparent)" }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {nodes.map((n) => {
          const p = at.get(n.id)!;
          return (
            <div key={n.id} className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
              <KindIcon kind={n.kind} size={labels ? "md" : "sm"} className="shadow-[0_0_0_3px_var(--background)]" />
              {labels && <span className="whitespace-nowrap rounded bg-card/80 px-1 text-[11px] text-muted-foreground">{n.label?.trim() || CATALOG[n.kind].label}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
