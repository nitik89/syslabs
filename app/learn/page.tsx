import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shell/page-header";
import { LESSONS } from "@/data/lessons";
import { ROADMAP } from "@/data/roadmap";

export const metadata: Metadata = { title: "All lessons" };

export default function LearnPage() {
  return (
    <>
      <PageHeader
        title="All lessons"
        description={`${LESSONS.length} short lessons to look up any idea. New here? The learning path puts them in order.`}
      />
      {/* One card per stage, title rows only; CSS columns pack short and long stages without gaps. */}
      <div className="mx-auto w-full max-w-[1280px] columns-1 gap-4 px-6 pb-12 md:columns-2 md:px-10 xl:columns-3">
        {ROADMAP.map((stage, i) => {
          const lessons = LESSONS.filter((l) => l.stage === stage.id);
          if (lessons.length === 0) return null;
          return (
            <section key={stage.id} className="surface mb-4 break-inside-avoid overflow-hidden rounded-2xl" aria-labelledby={`stage-${stage.id}`}>
              <h2 id={`stage-${stage.id}`} className="flex items-center gap-2.5 border-b border-border px-4 py-3 text-[15px] font-semibold">
                <span className="flex size-6 items-center justify-center rounded-full bg-white/[0.08] text-[12px] font-semibold tabular-nums">
                  {i + 1}
                </span>
                <span className="flex-1">{stage.title}</span>
                <span className="text-[13px] font-normal text-muted-foreground">
                  {lessons.length} lesson{lessons.length === 1 ? "" : "s"}
                </span>
              </h2>
              <ul className="divide-y divide-border">
                {lessons.map((l) => (
                  <li key={l.id}>
                    <Link
                      href={`/learn/${l.id}`}
                      className="flex items-center px-4 py-2.5 outline-none transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.05]"
                    >
                      <span className="min-w-0 flex-1 text-[14px]">{l.title}</span>
                      <span className="shrink-0 pl-3 text-[13px] text-muted-foreground">{l.minutes} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
