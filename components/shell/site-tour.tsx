"use client";

import { useRouter } from "next/navigation";
import { WorkspaceTour, type Step } from "@/components/challenges/workspace-tour";
import { PATH } from "@/lib/path";

const SITE_TOUR_DONE_KEY = "syslab:site-tour-done";
/** Dispatched on window by any page that offers the tour; the app shell opens it. */
export const OPEN_TOUR_EVENT = "syslab:open-tour";

/** The tour of the whole site: one card per section, then straight into the first step. */
const SITE_STEPS: Step[] = [
  {
    target: "center",
    title: "Welcome to SysLab",
    body: "Every app is made of parts: servers, databases, caches. System design is choosing the parts and how they connect. Here you draw it, send traffic through it, and see what breaks.",
  },
  {
    target: "nav-/roadmap",
    title: "Learn: follow the steps",
    body: "Everything in one order. Read a short lesson, fix a broken system that needs that idea, then design one yourself. No experience needed.",
  },
  {
    target: "nav-/challenges",
    title: "Practice: pick any problem",
    body: "All the problems in one place, for when you want to choose for yourself, plus mock interviews and estimation drills. Real world, next to it, has outages that really happened.",
  },
  {
    target: "nav-/lab",
    title: "Lab: try your own ideas",
    body: "An empty canvas with every component. Nothing is graded.",
  },
  {
    target: "nav-/progress",
    title: "Progress: see how far you've come",
    body: "Your scores, streak and saved designs. They stay in this browser unless you sign in.",
  },
];

export function SiteTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  return (
    <WorkspaceTour
      open={open}
      onClose={onClose}
      steps={SITE_STEPS}
      doneKey={SITE_TOUR_DONE_KEY}
      endLabel="Start step 1"
      onEnd={() => router.push(PATH[0].href as Parameters<typeof router.push>[0])}
    />
  );
}
