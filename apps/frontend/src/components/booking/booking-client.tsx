"use client";

import * as React from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Scissors } from "lucide-react";
import type { Coiffeur } from "@repo/types";
import { getCoiffeurs } from "@/services/coiffeur";
import { BookingSteps } from "@/components/booking/booking-steps";
import { CoiffeurList } from "@/components/booking/coiffeur-list";
import { Button } from "@/ui/button";

export function BookingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCoiffeurId = searchParams.get("coiffeurId");

  const [coiffeurs, setCoiffeurs] = React.useState<Coiffeur[]>([]);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialCoiffeurId,
  );
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchCoiffeursList = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCoiffeurs(20, 0);
      setCoiffeurs(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to load coiffeurs. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCoiffeursList();
  }, [fetchCoiffeursList]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const params = useParams<{ locale?: string }>();
  const locale = params?.locale;
  const localePrefix = locale ? `/${locale}` : "";

  const handleNext = () => {
    if (selectedId) {
      router.push(`${localePrefix}/book/services?coiffeurId=${encodeURIComponent(selectedId)}`);
    }
  };

  const handlePrevious = () => {
    router.back();
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header with back link & Coiffuerly logo */}
      <header className="flex items-center justify-between border-b pb-4">
        <button
          type="button"
          onClick={handlePrevious}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 font-bold text-lg text-brand-600 dark:text-brand-400">
          <Scissors className="h-5 w-5" />
          <span>Coiffuerly</span>
        </div>
      </header>

      {/* Booking progress steps */}
      <BookingSteps currentStep={1} />

      {/* Main step heading */}
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Choose Your Coiffeur
        </h2>
        <p className="text-sm text-muted-foreground">
          Select a salon or stylist below to explore services and book an appointment.
        </p>
      </div>

      {/* Coiffeurs list (loading, error, empty, grid) */}
      <CoiffeurList
        coiffeurs={coiffeurs}
        selectedId={selectedId}
        onSelect={handleSelect}
        isLoading={isLoading}
        error={error}
        onRetry={fetchCoiffeursList}
      />

      {/* Bottom navigation buttons */}
      <div className="flex items-center justify-between pt-6 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrevious}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </Button>

        <Button
          type="button"
          onClick={handleNext}
          disabled={!selectedId}
          className="gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium px-8 disabled:opacity-50 disabled:pointer-events-none"
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

