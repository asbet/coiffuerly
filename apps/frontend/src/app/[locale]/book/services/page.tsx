import { Suspense } from "react";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";
import { ServiceSelectClient } from "@/components/booking/service-select-client";

export default function BookServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="h-10 flex justify-between items-center border-b pb-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-2 w-full" />
          </div>
          <div className="max-w-2xl mx-auto space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="max-w-none p-4 flex items-center gap-4">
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
        </div>
      }
    >
      <ServiceSelectClient />
    </Suspense>
  );
}
