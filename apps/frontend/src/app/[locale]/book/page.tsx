import { Suspense } from "react";
import { BookingClient } from "@/components/booking/booking-client";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="h-10 flex justify-between items-center border-b pb-4">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-2 w-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="max-w-none p-5 space-y-4">
                <Skeleton className="h-14 w-14 rounded-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </Card>
            ))}
          </div>
        </div>
      }
    >
      <BookingClient />
    </Suspense>
  );
}

