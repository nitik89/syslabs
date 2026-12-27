import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { InterviewList } from "@/components/interview/interview-list";

export const metadata: Metadata = { title: "Mock interviews" };

export default function InterviewPage() {
  return (
    <>
      <PageHeader
        title="Mock interviews"
        description="45 minutes to design one system, with a surprise halfway through. You get a scorecard at the end. Best after stage 5 of the learning path."
      />
      <div className="mx-auto w-full max-w-[1280px] px-6 pb-12 md:px-10">
        <InterviewList />
      </div>
    </>
  );
}
