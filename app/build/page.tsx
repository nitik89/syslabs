import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { ChallengeList, ProgressSummary } from "@/components/challenges/challenge-list";
import { DESIGN_PROBLEMS } from "@/lib/path";

export const metadata: Metadata = { title: "Design a system" };

export default function BuildPage() {
  return (
    <>
      <PageHeader
        title="Design a system from scratch"
        description="Pick a product, read what it must do, and draw it on a blank canvas. Stuck? Every problem has hints and a solution you can reveal."
        actions={<ProgressSummary challenges={DESIGN_PROBLEMS} noun="problems" />}
      />
      <div className="px-6 pb-10 md:px-10">
        <ChallengeList challenges={DESIGN_PROBLEMS} filters />
      </div>
    </>
  );
}
