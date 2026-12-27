/** What really happened, for problems based on a public outage. Shown with the solution, because it gives the cause away. */
import { ExternalLink } from "lucide-react";
import type { RealStory as Story } from "@/lib/challenges/types";

export function RealStory({ story }: { story: Story }) {
  return (
    <section className="space-y-3 rounded-xl border border-border bg-white/[0.02] p-4" aria-label="What really happened">
      <h2 className="text-[14px] font-semibold">
        What really happened: {story.company}, {story.date}
      </h2>
      {story.what.map((p) => (
        <p key={p} className="max-w-3xl text-[14px] leading-relaxed text-foreground/90">
          {p}
        </p>
      ))}
      <p className="max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">How our version differs.</span> {story.simplified}
      </p>
      <a
        href={story.source.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 text-[13px] text-brand-blue hover:underline"
      >
        {story.source.label} <ExternalLink className="size-3.5" aria-label="(opens in a new tab)" />
      </a>
    </section>
  );
}
