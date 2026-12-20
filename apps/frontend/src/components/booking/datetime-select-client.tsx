"use client";

import * as React from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Scissors,
  CheckCircle2,
  Sparkles,
  AlertCircle,
  MapPin,
  Phone,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import type { Coiffeur, Service } from "@repo/types";
import { getCoiffeur } from "@/services/coiffeur";
import { createAppointment } from "@/services/appointment";
import { BookingFooter, BookingPage } from "@/components/booking/booking-page";
import { CoiffeurAvatar } from "@/components/booking/coiffeur-avatar";
import { StateMessage } from "@/components/feedback/state-message";
import { formatDuration, formatPrice } from "@/lib/format";
import {
  focusRing,
  sectionDescription,
  sectionHeading,
  sectionTitle,
  solidSelection,
  summaryCard,
} from "@/lib/ui";
import { Button } from "@/ui/button";
import { Card } from "@/ui/card";
import { Skeleton } from "@/ui/skeleton";
import { cn } from "@/utils";

interface DateOption {
  dateString: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue, etc.
  dayNumber: number; // 16
  monthName: string; // Nov
  isWeekend: boolean;
}

function generateUpcomingDates(daysCount = 14): DateOption[] {
  const dates: DateOption[] = [];
  const today = new Date();

  for (let i = 1; i <= daysCount; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const monthName = d.toLocaleDateString("en-US", { month: "short" });
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    dates.push({
      dateString,
      dayName,
      dayNumber: d.getDate(),
      monthName,
      isWeekend,
    });
  }

  return dates;
}

interface TimeSlotGroup {
  period: "morning" | "afternoon" | "evening";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  slots: string[];
}

const timeSlotGroups: TimeSlotGroup[] = [
  {
    period: "morning",
    label: "Morning",
    icon: Sunrise,
    slots: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"],
  },
  {
    period: "afternoon",
    label: "Afternoon",
    icon: Sun,
    slots: [
      "12:00",
      "12:30",
      "13:00",
      "13:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
    ],
  },
  {
    period: "evening",
    label: "Evening",
    icon: Sunset,
    slots: ["16:00", "16:30", "17:00", "17:30", "18:00"],
  },
];

function DateTimeSelectSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex items-center gap-4 rounded-xl border p-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function DateTimeSelectClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale;
  const localePrefix = locale ? `/${locale}` : "";

  const coiffeurId = searchParams.get("coiffeurId");
  const serviceIdsParam = searchParams.get("serviceIds") || "";
  const initialDate = searchParams.get("date");
  const initialTime = searchParams.get("time");

  const [coiffeur, setCoiffeur] = React.useState<Coiffeur | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const availableDates = React.useMemo(() => generateUpcomingDates(14), []);
  const [selectedDate, setSelectedDate] = React.useState<string | null>(
    initialDate || availableDates[0]?.dateString || null,
  );
  const [selectedTime, setSelectedTime] = React.useState<string | null>(
    initialTime || null,
  );

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isConfirmed, setIsConfirmed] = React.useState(false);
  const [bookingReference, setBookingReference] = React.useState<string | null>(
    null,
  );
  const [bookingError, setBookingError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!coiffeurId) {
      setIsLoading(false);
      setError("No coiffeur selected. Please go back and select a coiffeur.");
      return;
    }

    if (!serviceIdsParam) {
      setIsLoading(false);
      setError(
        "No services selected. Please go back and select at least one service.",
      );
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
  }, [coiffeurId, serviceIdsParam]);

  const selectedServiceIds = React.useMemo(() => {
    return new Set(serviceIdsParam.split(",").filter(Boolean));
  }, [serviceIdsParam]);

  const selectedServices: Service[] = React.useMemo(() => {
    if (!coiffeur) return [];
    return coiffeur.services.filter((s) => selectedServiceIds.has(s.id));
  }, [coiffeur, selectedServiceIds]);

  const totalPrice = React.useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.priceCents, 0);
  }, [selectedServices]);

  const totalDuration = React.useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.durationMin, 0);
  }, [selectedServices]);

  const handlePrevious = () => {
    if (coiffeurId) {
      router.push(
        `${localePrefix}/book/services?coiffeurId=${encodeURIComponent(coiffeurId)}&serviceIds=${encodeURIComponent(serviceIdsParam)}`,
      );
    } else {
      router.push(`${localePrefix}/book`);
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedDate || !selectedTime || !coiffeurId) return;

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const startTimeISO = new Date(
        `${selectedDate}T${selectedTime}:00`,
      ).toISOString();

      const appointment = await createAppointment({
        coiffeurId,
        serviceIds: Array.from(selectedServiceIds),
        startTime: startTimeISO,
      });

      setBookingReference(appointment.referenceCode);
      setIsConfirmed(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to confirm appointment. Please choose another slot or try again.";
      setBookingError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    router.push(`${localePrefix}/book`);
  };

  const handleGoHome = () => {
    router.push(`${localePrefix}/`);
  };

  const selectedDateObject = availableDates.find(
    (d) => d.dateString === selectedDate,
  );

  const formattedDateTimeString =
    selectedDateObject && selectedTime
      ? `${selectedDateObject.dayName}, ${selectedDateObject.monthName} ${selectedDateObject.dayNumber} at ${selectedTime}`
      : null;

  const showFooter = !isLoading && !error && !isConfirmed;

  return (
    <BookingPage
      currentStep={3}
      showBack={!isConfirmed}
      onBack={handlePrevious}
      backLabel="Back to Services"
      backAriaLabel="Back to Services"
      footer={
        showFooter ? (
          <BookingFooter
            onPrevious={handlePrevious}
            onNext={handleConfirmBooking}
            nextLabel="Confirm & Book"
            loadingLabel="Confirming..."
            nextDisabled={!selectedDate || !selectedTime}
            isNextLoading={isSubmitting}
            nextIcon={false}
          />
        ) : undefined
      }
    >
      {isLoading ? (
        <DateTimeSelectSkeleton />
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
      ) : isConfirmed ? (
        /* Confirmed Screen */
        <div
          data-testid="booking-confirmed-card"
          className="mx-auto max-w-2xl space-y-6 rounded-3xl border bg-card p-8 text-center shadow-sm sm:p-12"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-inner dark:bg-emerald-950/60 dark:text-emerald-400">
            <CheckCircle2 className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Confirmed Appointment</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              You&apos;re All Set!
            </h2>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
              Your appointment with{" "}
              <span className="font-semibold text-foreground">
                {coiffeur?.displayName}
              </span>{" "}
              at{" "}
              <span className="font-semibold text-foreground">
                {coiffeur?.salonName}
              </span>{" "}
              has been successfully booked.
            </p>
          </div>

          {/* Reference badge */}
          <div className="inline-block rounded-xl bg-muted/60 p-3 dark:bg-muted/30">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Booking Reference
            </p>
            <p className="font-mono text-lg font-bold text-brand">
              {bookingReference}
            </p>
          </div>

          {/* Receipt Breakdown Card */}
          <div className="space-y-4 rounded-2xl border bg-background/60 p-5 text-left">
            <div className="flex items-center gap-3 border-b pb-3">
              <CalendarIcon className="h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-xs text-muted-foreground">Date & Time</p>
                <p className="text-sm font-semibold text-foreground">
                  {formattedDateTimeString}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border-b pb-3">
              <MapPin className="h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-xs text-muted-foreground">Salon Location</p>
                <p className="text-sm font-semibold text-foreground">
                  {coiffeur?.address}
                </p>
              </div>
            </div>

            {coiffeur?.phone && (
              <div className="flex items-center gap-3 border-b pb-3">
                <Phone className="h-5 w-5 shrink-0 text-brand" />
                <div>
                  <p className="text-xs text-muted-foreground">Salon Contact</p>
                  <p className="text-sm font-semibold text-foreground">
                    {coiffeur.phone}
                  </p>
                </div>
              </div>
            )}

            <div>
              <p className="mb-2 text-xs text-muted-foreground">
                Booked Services
              </p>
              <div className="space-y-1.5">
                {selectedServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-foreground">
                      {svc.name}{" "}
                      <span className="text-xs text-muted-foreground">
                        ({formatDuration(svc.durationMin)})
                      </span>
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPrice(svc.priceCents)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between border-t pt-3 text-base font-bold">
                <span className="text-foreground">Total</span>
                <span className="text-brand">{formatPrice(totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handleBookAnother}
              className="flex-1 gap-2"
            >
              <Scissors className="h-4 w-4" />
              Book Another Appointment
            </Button>
            <Button type="button" onClick={handleGoHome} className="flex-1">
              Back to Home
            </Button>
          </div>
        </div>
      ) : (
        /* Date & Time Selection View */
        <div className="space-y-8">
          {/* Step heading */}
          <div className={sectionHeading}>
            <h2 className={sectionTitle}>Choose Date & Time</h2>
            <p className={sectionDescription}>
              Select your preferred appointment date and time with{" "}
              {coiffeur?.displayName}.
            </p>
          </div>

          {/* Booking Error Banner */}
          {bookingError && (
            <div
              data-testid="booking-error-alert"
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{bookingError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left 2 Cols: Date & Time Selectors */}
            <div className="space-y-8 lg:col-span-2">
              {/* 1. Date Selector */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-brand" />
                  <h3 className="text-base font-semibold text-foreground">
                    Select Date
                  </h3>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Available appointment dates"
                  className="grid grid-cols-3 gap-2 sm:grid-cols-7"
                >
                  {availableDates.map((d) => {
                    const isSelected = selectedDate === d.dateString;
                    return (
                      <button
                        key={d.dateString}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`${d.dayName}, ${d.monthName} ${d.dayNumber}`}
                        onClick={() => setSelectedDate(d.dateString)}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-xl p-3 text-center",
                          focusRing,
                          solidSelection(isSelected),
                        )}
                      >
                        <span
                          className={cn(
                            "text-xs uppercase tracking-wider",
                            isSelected
                              ? "text-brand-100"
                              : "text-muted-foreground",
                          )}
                        >
                          {d.dayName}
                        </span>
                        <span className="my-0.5 text-lg font-bold leading-tight">
                          {d.dayNumber}
                        </span>
                        <span
                          className={cn(
                            "text-[10px]",
                            isSelected
                              ? "text-brand-100"
                              : "text-muted-foreground",
                          )}
                        >
                          {d.monthName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Time Slot Selector */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-brand" />
                  <h3 className="text-base font-semibold text-foreground">
                    Select Time Slot
                  </h3>
                </div>

                <div className="space-y-5">
                  {timeSlotGroups.map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.period} className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          <GroupIcon className="h-3.5 w-3.5 text-brand" />
                          <span>{group.label}</span>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label={`${group.label} time slots`}
                          className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6"
                        >
                          {group.slots.map((slot) => {
                            const isSelected = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${slot} slot`}
                                onClick={() => setSelectedTime(slot)}
                                className={cn(
                                  "rounded-lg px-3 py-2.5 text-center text-sm font-medium",
                                  focusRing,
                                  solidSelection(isSelected),
                                )}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Appointment Summary Card */}
            <div className="space-y-6">
              <Card className={summaryCard}>
                <h3 className="border-b pb-2 text-base font-bold text-foreground">
                  Booking Summary
                </h3>

                {/* Coiffeur preview */}
                <div className="flex items-center gap-3">
                  <CoiffeurAvatar
                    coiffeur={coiffeur ?? { displayName: "", avatarUrl: null }}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {coiffeur?.displayName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {coiffeur?.salonName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {coiffeur?.address}
                    </p>
                  </div>
                </div>

                {/* Selected Services */}
                <div className="space-y-2 border-t pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Services ({selectedServices.length})
                  </p>
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {selectedServices.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate pr-2 text-foreground">
                          {service.name}
                        </span>
                        <span className="shrink-0 font-semibold text-foreground">
                          {formatPrice(service.priceCents)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selected Date & Time Preview */}
                <div className="space-y-1.5 border-t pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Schedule
                  </p>
                  {formattedDateTimeString ? (
                    <div className="flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 p-2.5 text-xs font-semibold text-brand-600 dark:border-brand-900 dark:bg-brand-950/30 dark:text-brand-400">
                      <CalendarIcon className="h-4 w-4 shrink-0" />
                      <span>{formattedDateTimeString}</span>
                    </div>
                  ) : (
                    <p className="text-xs italic text-muted-foreground">
                      Please pick a time slot
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-1 border-t pt-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Est. Duration</span>
                    <span className="font-medium text-foreground">
                      {formatDuration(totalDuration)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-sm font-bold">
                    <span className="text-foreground">Total Price</span>
                    <span className="text-lg text-brand">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Submit button on sidebar */}
                <Button
                  type="button"
                  onClick={handleConfirmBooking}
                  disabled={!selectedDate || !selectedTime || isSubmitting}
                  className="w-full gap-2 py-3 shadow-sm"
                >
                  {isSubmitting ? (
                    <span>Confirming...</span>
                  ) : (
                    <>
                      <span>Book Appointment</span>
                      <Sparkles className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </Card>
            </div>
          </div>
        </div>
      )}
    </BookingPage>
  );
}
