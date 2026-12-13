"use client";

import * as React from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Scissors,
  AlertCircle,
} from "lucide-react";
import type { Coiffeur, Service } from "@repo/types";
import { getCoiffeur } from "@/services/coiffeur";
import { BookingSteps } from "@/components/booking/booking-steps";
import { Avatar, AvatarImage, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";
import { cn } from "@/utils";
import { formatMessage, getMessages } from "@/lib/i18n";

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}min`;
}

function formatPrice(priceCents: number): string {
  return `$${(priceCents / 100).toFixed(0)}`;
}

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
        "w-full flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200",
        "hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        isSelected
          ? "border-brand-600 bg-brand-50/50 dark:bg-brand-950/20"
          : "border-border bg-card hover:border-brand-300 dark:hover:border-brand-800",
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
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Coiffeur header skeleton */}
      <div className="rounded-xl border p-4 flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="text-right space-y-2">
          <Skeleton className="h-4 w-24 ml-auto" />
          <Skeleton className="h-4 w-16 ml-auto" />
        </div>
      </div>
      {/* Service rows skeleton */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border p-4 flex items-center gap-4">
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
  const t = getMessages(locale);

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
      setError(t.booking.errors.noCoiffeur);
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
          setError(t.booking.errors.coiffeurNotFound);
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
              : t.booking.errors.loadCoiffeur;
        setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchCoiffeur();
    return () => {
      cancelled = true;
    };
  }, [coiffeurId, locale, t.booking.errors]);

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

  const initials = coiffeur
    ? coiffeur.displayName
        .split(" ")
        .map((part) => part[0])
        .filter(Boolean)
        .join("")
        .toUpperCase()
        .slice(0, 2) || "C"
    : "";

  // Calculate summary
  const selectedServices = coiffeur
    ? coiffeur.services.filter((s) => selectedServiceIds.has(s.id))
    : [];
  const totalPrice = selectedServices.reduce(
    (sum, s) => sum + s.priceCents,
    0,
  );
  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + s.durationMin,
    0,
  );

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between border-b pb-4">
        <button
          type="button"
          onClick={handlePrevious}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t.booking.backToCoiffeurs}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.booking.backToCoiffeurs}</span>
        </button>

        <div className="flex items-center gap-2 font-bold text-lg text-brand-600 dark:text-brand-400">
          <Scissors className="h-5 w-5" />
          <span>Coiffuerly</span>
        </div>
      </header>

      {/* Booking progress steps */}
      <BookingSteps currentStep={2} messages={t.booking} />

      {/* Content */}
      {isLoading ? (
        <ServiceSelectSkeleton />
      ) : error ? (
        <div className="rounded-2xl border bg-card p-12 text-center space-y-4 max-w-xl mx-auto">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <AlertCircle className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-foreground">
              {t.common.error}
            </h2>
            <p className="text-muted-foreground text-sm">{error}</p>
          </div>
          <Button
            variant="outline"
            onClick={handlePrevious}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.common.goBack}
          </Button>
        </div>
      ) : coiffeur ? (
        <div className="w-full max-w-2xl mx-auto space-y-4">
          {/* Step heading */}
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {t.booking.selectServices}
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatMessage(t.booking.selectServicesDescription, {
                name: coiffeur.displayName,
              })}
            </p>
          </div>

          {/* Coiffeur info card */}
          <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
            <Avatar className="h-12 w-12 border-2 border-border/60">
              {coiffeur.avatarUrl && (
                <AvatarImage
                  src={coiffeur.avatarUrl}
                  alt={coiffeur.displayName}
                />
              )}
              <AvatarFallback className="bg-brand-100 text-brand-800 font-semibold dark:bg-brand-950 dark:text-brand-200">
                {initials}
              </AvatarFallback>
            </Avatar>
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
              {t.booking.noServicesListed}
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
            <div className="rounded-xl border border-brand-200 bg-brand-50/50 dark:border-brand-900 dark:bg-brand-950/20 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {formatMessage(
                    selectedServiceIds.size === 1
                      ? t.booking.serviceSelected
                      : t.booking.servicesSelected,
                    { count: selectedServiceIds.size },
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatMessage(t.booking.totalDuration, {
                    duration: formatDuration(totalDuration),
                  })}
                </p>
              </div>
              <p className="text-lg font-bold text-brand-600 dark:text-brand-400">
                {formatPrice(totalPrice)}
              </p>
            </div>
          )}
        </div>
      ) : null}

      {/* Bottom navigation */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.previous}
        </Button>

        <Button
          type="button"
          onClick={handleNext}
          disabled={selectedServiceIds.size === 0}
          className="gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium px-8 disabled:opacity-50 disabled:pointer-events-none"
        >
          {t.common.next}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

