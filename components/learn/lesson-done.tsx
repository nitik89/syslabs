"use client";

/** The end of every lesson: tick it off and go straight to the next step on the path. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { PROGRESS_EVENT, getRepo } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import type { PathStep } from "@/lib/path";
import { STEP_KIND, StepTile } from "@/components/roadmap/step-kind";

export function LessonDone({ lessonId, next }: { lessonId: string; next: PathStep | null }) {
  const router = useRouter();
  const [read, setRead] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getRepo()
      .getLessonsRead()
      .then(
        (l) => !cancelled && setRead(l.includes(lessonId)),
        () => {}, // not worth an error here: the button still works
      );
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  /** Save the tick, then move on. A failed save shouldn't trap the reader on this page. */
  const finish = async () => {
    try {
      await getRepo().markLessonRead(lessonId);
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    } catch {
      toast.error("Couldn't save that you read this lesson.");
    }
    router.push((next?.href ?? "/roadmap") as "/");
  };

  return (
    <section className="surface flex flex-wrap items-center gap-4 rounded-2xl p-5" aria-label="Next step">
      {next && <StepTile kind={next.kind} className="size-10 rounded-lg [&_svg]:size-[18px]" />}
      <div className="min-w-52 flex-1">
        <p className="text-[13px] text-muted-foreground">{next ? `Next: ${STEP_KIND[next.kind].label.toLowerCase()}` : "That was the last step"}</p>
        <h2 className="text-[16px] font-semibold">{next ? next.title : "Back to the learning path"}</h2>
        {read && (
          <p className="mt-0.5 flex items-center gap-1 text-[13px] text-status-ok">
            <CheckCircle2 className="size-3.5" aria-hidden="true" /> You&apos;ve read this lesson
          </p>
        )}
      </div>
      <Button size="lg" onClick={() => void finish()}>
        {read ? "Continue" : "Done, next step"} <ArrowRight />
      </Button>
      {next && (
        <Link href="/roadmap" className="text-[13px] text-muted-foreground hover:text-foreground">
          See all steps
        </Link>
      )}
    </section>
  );
}
