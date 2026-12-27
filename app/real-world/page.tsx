import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { ChallengeList, ProgressSummary } from "@/components/challenges/challenge-list";
import { REAL_PROBLEMS } from "@/lib/path";

export const metadata: Metadata = { title: "Real world" };

/** Problems based on public outages, newest first. */
export default function RealWorldPage() {
  return (
    <>
      <PageHeader
        title="Outages that really happened"
        description="Each problem is a simplified version of a public outage, newest first. Fix it yourself, then read what really happened."
        actions={<ProgressSummary challenges={REAL_PROBLEMS} noun="problems" />}
      />
      <div className="px-6 pb-10 md:px-10">
        <ChallengeList challenges={REAL_PROBLEMS} />
      </div>
    </>
  );
}
