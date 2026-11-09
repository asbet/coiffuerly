import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Scissors } from "lucide-react";
import { BookingSteps } from "@/components/booking/booking-steps";
import { Button } from "@/ui/button";

async function DateTimePlaceholder({
  searchParams,
}: {
  searchParams: Promise<{ coiffeurId?: string }>;
}) {
  const { coiffeurId } = await searchParams;

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <header className="flex items-center justify-between border-b pb-4">
        <Button asChild variant="ghost" size="sm" className="gap-2">
          <Link
            href={
              coiffeurId ? `/book/services?coiffeurId=${coiffeurId}` : "/book"
            }
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Services</span>
          </Link>
        </Button>

        <div className="flex items-center gap-2 font-bold text-lg text-pink-600">
          <Scissors className="h-5 w-5" />
          <span>Coiffuerly</span>
        </div>
      </header>

      <BookingSteps currentStep={3} />

      <div className="rounded-2xl border bg-card p-12 text-center space-y-4 max-w-xl mx-auto">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400">
          <Calendar className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">
            Step 3: Choose Date & Time
          </h2>
          <p className="text-muted-foreground text-sm">
            {coiffeurId
              ? `Date & time picker for coiffeur ID: ${coiffeurId} is coming in the next phase!`
              : "Please select a coiffeur and services first."}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-6 border-t">
        <Button asChild variant="outline" className="gap-2">
          <Link
            href={
              coiffeurId
                ? `/book/services?coiffeurId=${coiffeurId}`
                : "/book/services"
            }
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function BookDateTimePage({
  searchParams,
}: {
  searchParams: Promise<{ coiffeurId?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <DateTimePlaceholder searchParams={searchParams} />
    </Suspense>
  );
}

