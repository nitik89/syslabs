import type { Metadata } from "next";
import { PageHeader } from "@/components/shell/page-header";
import { ReviewView } from "@/components/review/review-view";

export const metadata: Metadata = { title: "Flashcards" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Flashcards" description="Short questions from the lessons, a few a day. Each card comes back just before you'd forget it." />
      <div className="mx-auto w-full max-w-5xl px-6 pb-12 md:px-10">
        <ReviewView />
      </div>
    </>
  );
}
