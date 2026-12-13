"use client";

import * as React from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import type { Coiffeur } from "@repo/types";
import { getCoiffeurs } from "@/services/coiffeur";
import { CoiffeurList } from "@/components/booking/coiffeur-list";
import { BookingFooter, BookingPage } from "@/components/booking/booking-page";
import { sectionDescription, sectionHeading, sectionTitle } from "@/lib/ui";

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

  const params = useParams<{ locale?: string }>();
  const locale = params?.locale;
  const localePrefix = locale ? `/${locale}` : "";

  const handleNext = () => {
    if (selectedId) {
      router.push(
        `${localePrefix}/book/services?coiffeurId=${encodeURIComponent(selectedId)}`,
      );
    }
  };

  const handlePrevious = () => {
    router.back();
  };

  return (
    <BookingPage
      currentStep={1}
      onBack={handlePrevious}
      backLabel="Back"
      backAriaLabel="Back to home"
      footer={
        <BookingFooter
          onPrevious={handlePrevious}
          onNext={handleNext}
          nextDisabled={!selectedId}
        />
      }
    >
      <div className={sectionHeading}>
        <h2 className={sectionTitle}>Choose Your Coiffeur</h2>
        <p className={sectionDescription}>
          Select a salon or stylist below to explore services and book an
          appointment.
        </p>
      </div>

      <CoiffeurList
        coiffeurs={coiffeurs}
        selectedId={selectedId}
        onSelect={setSelectedId}
        isLoading={isLoading}
        error={error}
        onRetry={fetchCoiffeursList}
      />
    </BookingPage>
  );
}
