import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { Skeleton } from "@/ui/skeleton";

/** Shared Suspense fallback used by the three booking route pages. */
export function BookingSuspenseFallback({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <Container size="lg" className="space-y-8 py-8">
      <div className="flex h-10 items-center justify-between border-b pb-4">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-6 w-28" />
      </div>

      <div className="space-y-4">
        <Skeleton className="h-8 w-60" />
        <Skeleton className="h-2 w-full" />
      </div>

      {children}
    </Container>
  );
}
