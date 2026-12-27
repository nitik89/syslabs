import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { RoadmapView } from "@/components/roadmap/roadmap";

export const metadata: Metadata = { title: "Learning path" };

export default function RoadmapPage() {
  return (
    <>
      <PageHeader
        title="Learning path"
        description="Start at the top and take one step at a time. Each stage builds on the one before it."
      />
      <div className="mx-auto w-full max-w-[1280px] px-6 pb-12 md:px-10">
        <RoadmapView />
      </div>
    </>
  );
}
