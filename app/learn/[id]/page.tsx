import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronDown, Cog, Lightbulb, MessageSquareQuote, Scale, Target, Workflow } from "lucide-react";
import { LESSONS, getLesson } from "@/data/lessons";
import { ROADMAP } from "@/data/roadmap";
import { LESSON_DIAGRAMS } from "@/data/lesson-diagrams";
import { LESSON_DEEP } from "@/data/lesson-deep";
import { LessonDiagram } from "@/components/learn/lesson-diagram";
import { LessonDone } from "@/components/learn/lesson-done";
import { relatedProblems } from "@/lib/challenges/articles";
import { PATH, stepAfter } from "@/lib/path";

function SectionTitle({ icon: Icon, children, tone = "text-brand-blue" }: { icon: typeof Cog; children: React.ReactNode; tone?: string }) {
  return (
    <h2 className="flex items-center gap-2 text-[20px] font-semibold tracking-tight">
      <Icon className={`size-[18px] ${tone}`} aria-hidden="true" /> {children}
    </h2>
  );
}

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getLesson(id)?.title ?? "Lesson" };
}

export default function LessonPage({ params }: PageProps<"/learn/[id]">) {
  return (
    <Suspense>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: PageProps<"/learn/[id]">["params"] }) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const stage = ROADMAP.find((s) => s.id === lesson.stage)!;
  const step = PATH.find((s) => s.id === lesson.id)!;
  const diagram = LESSON_DIAGRAMS[lesson.id];
  const deep = LESSON_DEEP[lesson.id];
  const related = relatedProblems(lesson.id);

  return (
    <article className="mx-auto w-full max-w-3xl space-y-8 px-6 py-10 md:px-10">
      <Link href="/roadmap" className="flex w-fit items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Learning path
      </Link>
      <header className="space-y-3">
        <p className="text-[13px] text-muted-foreground">
          {stage.title}: step {step.n} of {stage.steps.length}, about {lesson.minutes} minutes
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.02em]">{lesson.title}</h1>
        <p className="text-[16px] leading-relaxed text-muted-foreground">{lesson.summary}</p>
      </header>

      {diagram && <LessonDiagram diagram={diagram} id={`d-${lesson.id}`} />}

      <section className="space-y-3">
        <SectionTitle icon={Lightbulb}>Key ideas</SectionTitle>
      <ol className="space-y-3">
        {lesson.points.map((p, i) => (
          <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-white/[0.06] font-mono text-[11px] text-muted-foreground">{i + 1}</span>
            {p}
          </li>
        ))}
      </ol>
      </section>

      {deep && (
          <section className="surface space-y-3 rounded-2xl p-5">
            <SectionTitle icon={Workflow} tone="text-brand-cyan">
              Worked example: {deep.example.title}
            </SectionTitle>
            <ol className="space-y-2.5">
              {deep.example.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-[15px] leading-relaxed">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-cyan/12 font-mono text-[11px] font-semibold text-brand-cyan">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
      )}

      <aside className="flex gap-3 rounded-2xl border border-brand-blue/30 bg-brand-blue/[0.07] p-4">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden="true" />
        <p className="text-[14px] leading-relaxed">
          <span className="font-semibold">Rule of thumb. </span>
          {lesson.ruleOfThumb}
        </p>
      </aside>

      <LessonDone lessonId={lesson.id} next={stepAfter(lesson.id)} />

      {deep && (
        // Folded so a first read stays short; everything is here on the second pass or before an interview.
        <details className="group surface rounded-2xl">
          <summary className="flex cursor-pointer list-none items-center gap-3 p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <span className="flex-1">
              <span className="block text-[16px] font-semibold">Go deeper</span>
              <span className="block text-[13px] text-muted-foreground">How it works inside, trade-offs, common mistakes and interview tips. Skip it on a first read.</span>
            </span>
            <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="space-y-8 border-t border-border p-5">
          <section className="space-y-5">
            <SectionTitle icon={Cog}>Under the hood</SectionTitle>
            {deep.sections.map((sec) => (
              <div key={sec.heading} className="space-y-2.5">
                <h3 className="text-[16px] font-semibold">{sec.heading}</h3>
                {sec.body.map((p) => (
                  <p key={p} className="text-[15px] leading-relaxed text-foreground/85">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <SectionTitle icon={Scale} tone="text-brand-violet">
              Trade-offs
            </SectionTitle>
            <div className="overflow-x-auto rounded-2xl border border-border">
              <table className="w-full min-w-[520px] text-left text-[14px]">
                <thead>
                  <tr className="border-b border-border bg-white/[0.02] text-[11px] text-muted-foreground">
                    <th className="px-4 py-2.5 font-normal">Option</th>
                    <th className="px-4 py-2.5 font-normal">Good</th>
                    <th className="px-4 py-2.5 font-normal">Costs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {deep.tradeoffs.map((t) => (
                    <tr key={t.option} className="align-top">
                      <td className="px-4 py-3 font-semibold">{t.option}</td>
                      <td className="px-4 py-3 text-status-ok">{t.pros}</td>
                      <td className="px-4 py-3 text-muted-foreground">{t.cons}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="space-y-3 rounded-2xl border border-status-crit/25 bg-status-crit/[0.05] p-5">
              <SectionTitle icon={AlertTriangle} tone="text-status-crit">
                Common mistakes
              </SectionTitle>
              <ul className="space-y-2">
                {deep.mistakes.map((m) => (
                  <li key={m} className="flex gap-2 text-[14px] leading-relaxed">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-status-crit" aria-hidden="true" />
                    {m}
                  </li>
                ))}
              </ul>
            </section>
            <section className="space-y-3 rounded-2xl border border-brand-blue/25 bg-brand-blue/[0.05] p-5">
              <SectionTitle icon={MessageSquareQuote}>In an interview</SectionTitle>
              <ul className="space-y-2">
                {deep.interview.map((m) => (
                  <li key={m} className="flex gap-2 text-[14px] leading-relaxed">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden="true" />
                    {m}
                  </li>
                ))}
              </ul>
            </section>
          </div>
          </div>
        </details>
      )}

      {related.length > 1 && (
        <section className="space-y-3">
          <SectionTitle icon={Target}>More problems that use this idea</SectionTitle>
          <ul className="grid gap-2 sm:grid-cols-2">
            {related.map((p) => (
              <li key={p.id}>
                <Link
                  href={`${p.mode === "build" ? "/build" : "/challenges"}/${p.id}`}
                  className="surface surface-hover flex items-center gap-2.5 rounded-xl px-3.5 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold">{p.title}</span>
                    <span className="block text-[12px] text-muted-foreground">{p.mode === "build" ? "Design a system" : "Fix a system"}</span>
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                      p.difficulty === "Easy" ? "bg-status-ok/12 text-status-ok" : p.difficulty === "Medium" ? "bg-status-warn/12 text-status-warn" : "bg-status-crit/12 text-status-crit"
                    }`}
                  >
                    {p.difficulty}
                  </span>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
