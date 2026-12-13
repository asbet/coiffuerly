import { Suspense } from "react";
import { BookingSuspenseFallback } from "@/components/booking/booking-suspense";
import { ServiceSelectClient } from "@/components/booking/service-select-client";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";

export default function BookServicesPage() {
  return (
    <Suspense
      fallback={
        <BookingSuspenseFallback>
          <div className="mx-auto max-w-2xl space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="flex items-center gap-4 p-4">
                <Skeleton className="h-5 w-5 rounded" />
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-5 w-12" />
              </Card>
            ))}
          </div>
        </BookingSuspenseFallback>
      }
    >
      <ServiceSelectClient />
    </Suspense>
  );
}
