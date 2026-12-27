"use client";

/** A round of five estimation questions: type a rough answer, see the working, get a score. Questions come from lib/drills.ts. */
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, CircleX } from "lucide-react";
import { ROUND_SIZE, howFar, isClose, makeRound, parseGuess, say, type Drill, type DrillRound } from "@/lib/drills";
import { fmtDate } from "@/lib/format";
import { PROGRESS_EVENT, getRepo } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DrillView() {
  const [round, setRound] = useState<Drill[] | null>(null);
  const [at, setAt] = useState(0); // which question; past the last one means the score is showing
  const [text, setText] = useState("");
  const [guess, setGuess] = useState<number | null>(null); // set once the answer has been checked
  const [invalid, setInvalid] = useState(false);
  const [right, setRight] = useState(0);
  const [past, setPast] = useState<DrillRound[]>([]);
  const [notSaved, setNotSaved] = useState(false);

  useEffect(() => {
    getRepo().getDrillRounds().then(setPast, () => {}); // old scores are a nice extra: the drill works without them
  }, []);

  /** Questions are made on click, not while rendering: random numbers would differ between server and browser. */
  const start = () => {
    setRound(makeRound(Math.random));
    setAt(0);
    setText("");
    setGuess(null);
    setInvalid(false);
    setRight(0);
    setNotSaved(false);
  };

  /** Check the answer. The round is saved with the last answer, so leaving before the score page loses nothing. */
  const check = async (drill: Drill, isLast: boolean) => {
    const n = parseGuess(text);
    setInvalid(n === null);
    if (n === null) return;
    const score = right + (isClose(n, drill.answer) ? 1 : 0);
    setGuess(n);
    setRight(score);
    if (!isLast) return;
    try {
      setPast(await getRepo().saveDrillRound(score, ROUND_SIZE));
      window.dispatchEvent(new Event(PROGRESS_EVENT));
    } catch {
      setNotSaved(true);
    }
  };

  const next = () => {
    setAt(at + 1);
    setText("");
    setGuess(null);
  };

  if (!round) {
    return (
      <div className="max-w-2xl space-y-8">
        <section className="surface space-y-4 rounded-2xl p-6">
          <h2 className="text-lg font-semibold tracking-tight">Five questions, about three minutes</h2>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Round the numbers and don&apos;t reach for a calculator. An answer counts if it&apos;s no more than twice too high or too low, because that&apos;s
            close enough to pick a design.
          </p>
          <Button size="lg" onClick={start}>
            Start
          </Button>
        </section>
        <PastRounds rounds={past} />
      </div>
    );
  }

  if (at >= round.length) {
    return (
      <div className="max-w-2xl space-y-8">
        <section className="surface space-y-4 rounded-2xl p-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            {right} of {round.length} close enough
          </h2>
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            {right === round.length ? "Every one. The next round has new numbers." : "The next round has new numbers. The trick that helps most: call a day 100,000 seconds."}
          </p>
          {notSaved && <p className="text-[13px] text-status-warn">This score couldn&apos;t be saved in your browser.</p>}
          <Button size="lg" autoFocus onClick={start}>
            Another round
          </Button>
        </section>
        <PastRounds rounds={past} />
      </div>
    );
  }

  const drill = round[at];
  const isLast = at === round.length - 1;
  const close = guess !== null && isClose(guess, drill.answer);
  return (
    <section className="surface max-w-2xl space-y-5 rounded-2xl p-6" aria-label="Question">
      <p className="text-[13px] text-muted-foreground">
        Question {at + 1} of {round.length}
      </p>
      <h2 className="text-pretty text-xl font-semibold leading-snug tracking-[-0.01em]">{drill.question}</h2>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (guess === null) void check(drill, isLast);
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          {/* A new key per question, so the empty box takes the focus again. */}
          <Input
            key={at}
            autoFocus
            autoComplete="off"
            aria-label={`Your answer in ${drill.unit}`}
            aria-invalid={invalid}
            aria-describedby="answer-help"
            placeholder="Your answer"
            value={text}
            readOnly={guess !== null}
            onChange={(e) => setText(e.target.value)}
            className="h-10 w-44 text-[15px] md:text-[15px]"
          />
          <span className="text-[14px] text-muted-foreground">{drill.unit}</span>
          {guess === null && (
            <Button type="submit" size="lg">
              Check
            </Button>
          )}
        </div>
        <p id="answer-help" className={cn("text-[13px]", invalid ? "text-status-crit" : "text-muted-foreground")}>
          {invalid ? "Type a number above zero, like 1200, 1.2k or 3 million." : "You can write 1200, 1.2k or 3 million."}
        </p>
      </form>
      <div aria-live="polite">
        {guess !== null && (
          <div className="space-y-3 border-t border-border pt-5">
            <p className={cn("flex items-center gap-2 text-[15px] font-semibold", close ? "text-status-ok" : "text-status-crit")}>
              {close ? <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" /> : <CircleX className="size-4 shrink-0" aria-hidden="true" />}
              {close ? "Close enough" : `Not close: ${howFar(guess, drill.answer)}`}
            </p>
            <p className="text-[15px]">
              The answer is about <span className="font-semibold">{say(drill.answer)}</span> {drill.unit}.
            </p>
            <ol className="space-y-1 text-[14px] leading-relaxed text-muted-foreground">
              {drill.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
      {guess !== null && (
        <Button size="lg" autoFocus onClick={next}>
          {isLast ? "See your score" : "Next question"} <ArrowRight />
        </Button>
      )}
    </section>
  );
}

/** The last few scores, newest first. */
function PastRounds({ rounds }: { rounds: DrillRound[] }) {
  if (rounds.length === 0) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-[17px] font-semibold tracking-tight">Your last rounds</h2>
      <ul className="surface divide-y divide-border rounded-2xl">
        {rounds.slice(0, 5).map((r) => (
          <li key={r.at} className="flex justify-between px-4 py-3 text-[14px]">
            <span className="text-muted-foreground">{fmtDate(r.at)}</span>
            <span className="tabular-nums">
              {r.right} of {r.total}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
