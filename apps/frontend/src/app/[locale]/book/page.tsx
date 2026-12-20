import { Suspense } from "react";
import { BookingClient } from "@/components/booking/booking-client";
import { BookingSuspenseFallback } from "@/components/booking/booking-suspense";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <BookingSuspenseFallback>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="space-y-4 p-5">
                <Skeleton className="h-14 w-14 rounded-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </Card>
            ))}
          </div>
        </BookingSuspenseFallback>
      }
    >
      <BookingClient />
    </Suspense>
  );
}
