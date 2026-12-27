import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { ChallengeList, ProgressSummary } from "@/components/challenges/challenge-list";
import { FIX_PROBLEMS } from "@/lib/path";

export const metadata: Metadata = { title: "Fix a system" };

export default function ChallengesPage() {
  return (
    <>
      <PageHeader
        title="Fix a broken system"
        description="Each one is failing right now. Find the weak part, change the design, and run it until the tests pass. Start with an easy one."
        actions={<ProgressSummary challenges={FIX_PROBLEMS} noun="problems" />}
      />
      <div className="px-6 pb-10 md:px-10">
        <ChallengeList challenges={FIX_PROBLEMS} filters />
      </div>
    </>
  );
}
