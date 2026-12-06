import { Suspense } from "react";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";
import { DateTimeSelectClient } from "@/components/booking/datetime-select-client";

export default function BookDateTimePage() {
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-6 w-36" />
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-6 w-36" />
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-lg" />
                ))}
              </div>
            </div>
            <Card className="max-w-none p-5 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-full" />
            </Card>
          </div>
        </div>
      }
    >
      <DateTimeSelectClient />
    </Suspense>
  );
}
