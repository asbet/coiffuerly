import { Suspense } from "react";
import { BookingSuspenseFallback } from "@/components/booking/booking-suspense";
import { DateTimeSelectClient } from "@/components/booking/datetime-select-client";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";

export default function BookDateTimePage() {
  return (
    <Suspense
      fallback={
        <BookingSuspenseFallback>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Skeleton className="h-6 w-36" />
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-6 w-36" />
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-lg" />
                ))}
              </div>
            </div>
            <Card className="space-y-4 p-5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-full" />
            </Card>
          </div>
        </BookingSuspenseFallback>
      }
    >
      <DateTimeSelectClient />
    </Suspense>
  );
}
