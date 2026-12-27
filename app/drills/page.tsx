import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { DrillView } from "@/components/drills/drill-view";

export const metadata: Metadata = { title: "Estimation drills" };

export default function DrillsPage() {
  return (
    <>
      <PageHeader
        title="Estimation drills"
        description="Interviews often start with rough numbers: how many requests, servers or terabytes? Practise doing them in your head."
      />
      <div className="px-6 pb-12 md:px-10">
        <DrillView />
      </div>
    </>
  );
}
