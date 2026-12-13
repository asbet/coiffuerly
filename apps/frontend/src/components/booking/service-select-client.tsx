"use client";

import * as React from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { ArrowLeft, Scissors, AlertCircle } from "lucide-react";
import type { Coiffeur, Service } from "@repo/types";
import { getCoiffeur } from "@/services/coiffeur";
import { BookingFooter, BookingPage } from "@/components/booking/booking-page";
import { CoiffeurAvatar } from "@/components/booking/coiffeur-avatar";
import { StateMessage } from "@/components/feedback/state-message";
import { formatDuration, formatPrice } from "@/lib/format";
import {
  focusRing,
  sectionDescription,
  sectionHeading,
  sectionTitle,
  selectionSurface,
} from "@/lib/ui";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";
import { cn } from "@/utils";

function ServiceRow({
  service,
  isSelected,
  onToggle,
}: {
  service: Service;
  isSelected: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(service.id)}
      className={cn(
        "flex w-full items-center gap-4 rounded-xl p-4 text-left transition-all duration-200 hover:shadow-sm",
        focusRing,
        selectionSurface(isSelected),
      )}
    >
      {/* Checkbox */}
      <div
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
          isSelected
            ? "border-brand-600 bg-brand-600"
            : "border-muted-foreground/40",
        )}
      >
        {isSelected && (
          <svg
            className="h-3 w-3 text-white"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2.5 6L5 8.5L9.5 3.5" />
          </svg>
        )}
      </div>

      {/* Scissors icon */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Scissors className="h-4 w-4" />
      </div>

      {/* Name & duration */}
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{service.name}</p>
        <p className="text-sm text-muted-foreground">
          {formatDuration(service.durationMin)}
        </p>
      </div>

      {/* Price */}
      <span className="shrink-0 font-semibold text-foreground">
        {formatPrice(service.priceCents)}
      </span>
    </button>
  );
}

function ServiceSelectSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      {/* Coiffeur header skeleton */}
      <div className="flex items-center gap-4 rounded-xl border p-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="space-y-2 text-right">
          <Skeleton className="ml-auto h-4 w-24" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
      </div>
      {/* Service rows skeleton */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border p-4">
          <Skeleton className="h-5 w-5 rounded" />
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
          <Skeleton className="h-5 w-12" />
        </div>
      ))}
    </div>
  );
}

export function ServiceSelectClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale;
  const localePrefix = locale ? `/${locale}` : "";

  const coiffeurId = searchParams.get("coiffeurId");
  const initialServiceIds = searchParams.get("serviceIds");

  const [coiffeur, setCoiffeur] = React.useState<Coiffeur | null>(null);
  const [selectedServiceIds, setSelectedServiceIds] = React.useState<
    Set<string>
  >(() => {
    if (initialServiceIds) {
      return new Set(initialServiceIds.split(",").filter(Boolean));
    }
    return new Set();
  });
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!coiffeurId) {
      setIsLoading(false);
      setError("No coiffeur selected. Please go back and select one.");
      return;
    }

    let cancelled = false;
    async function fetchCoiffeur() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getCoiffeur(coiffeurId!);
        if (cancelled) return;
        if (!data) {
          setError("Coiffeur not found. Please go back and select another.");
          return;
        }
        setCoiffeur(data);
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : typeof err === "object" && err !== null && "message" in err
              ? String((err as { message: unknown }).message)
              : "Failed to load coiffeur details.";
        setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchCoiffeur();
    return () => {
      cancelled = true;
    };
  }, [coiffeurId]);

  const handleToggle = (serviceId: string) => {
    setSelectedServiceIds((prev) => {
      const next = new Set(prev);
      if (next.has(serviceId)) {
        next.delete(serviceId);
      } else {
        next.add(serviceId);
      }
      return next;
    });
  };

  const handleNext = () => {
    if (coiffeurId && selectedServiceIds.size > 0) {
      const serviceIds = Array.from(selectedServiceIds).join(",");
      router.push(
        `${localePrefix}/book/datetime?coiffeurId=${encodeURIComponent(coiffeurId)}&serviceIds=${encodeURIComponent(serviceIds)}`,
      );
    }
  };

  const handlePrevious = () => {
    router.push(
      coiffeurId
        ? `${localePrefix}/book?coiffeurId=${encodeURIComponent(coiffeurId)}`
        : `${localePrefix}/book`,
    );
  };

  // Calculate summary
  const selectedServices = coiffeur
    ? coiffeur.services.filter((s) => selectedServiceIds.has(s.id))
    : [];
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.priceCents, 0);
  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + s.durationMin,
    0,
  );

  return (
    <BookingPage
      currentStep={2}
      onBack={handlePrevious}
      backLabel="Back to Coiffeurs"
      backAriaLabel="Back to coiffeurs"
      footer={
        <BookingFooter
          onPrevious={handlePrevious}
          onNext={handleNext}
          nextDisabled={selectedServiceIds.size === 0}
        />
      }
    >
      {isLoading ? (
        <ServiceSelectSkeleton />
      ) : error ? (
        <StateMessage
          icon={AlertCircle}
          tone="error"
          size="lg"
          title="Error"
          description={error}
          action={
            <Button
              variant="outline"
              onClick={handlePrevious}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
          }
        />
      ) : coiffeur ? (
        <div className="mx-auto w-full max-w-2xl space-y-4">
          {/* Step heading */}
          <div className={sectionHeading}>
            <h2 className={sectionTitle}>Select Services</h2>
            <p className={sectionDescription}>
              Choose the services you&apos;d like to book with{" "}
              {coiffeur.displayName}.
            </p>
          </div>

          {/* Coiffeur info card */}
          <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <CoiffeurAvatar coiffeur={coiffeur} size="md" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">
                {coiffeur.displayName}
              </p>
              <p className="text-sm text-muted-foreground">
                {coiffeur.salonName}
              </p>
            </div>
          </div>

          {/* Service list */}
          {coiffeur.services.length === 0 ? (
            <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
              This coiffeur has no services listed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {coiffeur.services.map((service) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  isSelected={selectedServiceIds.has(service.id)}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          )}

          {/* Summary */}
          {selectedServiceIds.size > 0 && (
            <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50/50 p-4 dark:border-brand-900 dark:bg-brand-950/20">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {selectedServiceIds.size} service
                  {selectedServiceIds.size > 1 ? "s" : ""} selected
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDuration(totalDuration)} total
                </p>
              </div>
              <p className="text-lg font-bold text-brand">
                {formatPrice(totalPrice)}
              </p>
            </div>
          )}
        </div>
      ) : null}
    </BookingPage>
  );
}
