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
  Mail,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import type { Coiffeur, Service, Appointment } from "@repo/types";
import { getCoiffeur } from "@/services/coiffeur";
import { createAppointment } from "@/services/appointment";
import { BookingSteps } from "@/components/booking/booking-steps";
import { Avatar, AvatarImage, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Card } from "@/ui/card";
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

interface DateOption {
  dateString: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue, etc.
  dayNumber: number; // 16
  monthName: string; // Nov
  isWeekend: boolean;
}

function generateUpcomingDates(daysCount = 14, locale = "en"): DateOption[] {
  const dates: DateOption[] = [];
  const today = new Date();
  const dateLocale = locale === "tr" ? "tr-TR" : "en-US";

  for (let i = 1; i <= daysCount; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    const dayName = d.toLocaleDateString(dateLocale, { weekday: "short" });
    const monthName = d.toLocaleDateString(dateLocale, { month: "short" });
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
    slots: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"],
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
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="rounded-xl border p-4 flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-6 w-36" />
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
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

export function DateTimeSelectClient({
  confirmationDelayMs = 100,
}: {
  confirmationDelayMs?: number;
} = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale;
  const localePrefix = locale ? `/${locale}` : "";
  const t = getMessages(locale);
  const b = t.booking;

  const coiffeurId = searchParams.get("coiffeurId");
  const serviceIdsParam = searchParams.get("serviceIds") || "";
  const initialDate = searchParams.get("date");
  const initialTime = searchParams.get("time");

  const [coiffeur, setCoiffeur] = React.useState<Coiffeur | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const availableDates = React.useMemo(
    () => generateUpcomingDates(14, locale),
    [locale],
  );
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
  const [confirmedAppointment, setConfirmedAppointment] =
    React.useState<Appointment | null>(null);
  const [bookingError, setBookingError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!coiffeurId) {
      setIsLoading(false);
      setError(b.errors.noCoiffeur);
      return;
    }

    if (!serviceIdsParam) {
      setIsLoading(false);
      setError(b.errors.noServices);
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
          setError(b.errors.coiffeurNotFound);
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
              : b.errors.loadCoiffeur;
        setError(message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchCoiffeur();
    return () => {
      cancelled = true;
    };
  }, [coiffeurId, serviceIdsParam, b.errors]);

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

      setConfirmedAppointment(appointment);
      setBookingReference(appointment.referenceCode);
      setIsConfirmed(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : b.errors.confirm;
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

  const initials = coiffeur
    ? coiffeur.displayName
        .split(" ")
        .map((part) => part[0])
        .filter(Boolean)
        .join("")
        .toUpperCase()
        .slice(0, 2) || "C"
    : "";

  const selectedDateObject = availableDates.find(
    (d) => d.dateString === selectedDate,
  );

  const formattedDateTimeString = selectedDateObject && selectedTime
    ? `${selectedDateObject.dayName}, ${selectedDateObject.monthName} ${selectedDateObject.dayNumber} ${b.at} ${selectedTime}`
    : null;

  const groupLabels: Record<TimeSlotGroup["period"], string> = {
    morning: b.morning,
    afternoon: b.afternoon,
    evening: b.evening,
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <header className="flex items-center justify-between border-b pb-4">
        {!isConfirmed ? (
          <button
            type="button"
            onClick={handlePrevious}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            aria-label={b.backToServices}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{b.backToServices}</span>
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2 font-bold text-lg text-brand-600 dark:text-brand-400">
          <Scissors className="h-5 w-5" />
          <span>Coiffuerly</span>
        </div>
      </header>

      {/* Booking progress steps */}
      <BookingSteps currentStep={3} messages={b} />

      {/* Content */}
      {isLoading ? (
        <DateTimeSelectSkeleton />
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
          <Button variant="outline" onClick={handlePrevious} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t.common.goBack}
          </Button>
        </div>
      ) : isConfirmed ? (
        /* Confirmed Screen */
        <div
          data-testid="booking-confirmed-card"
          className="rounded-3xl border bg-card p-8 sm:p-12 text-center space-y-6 max-w-2xl mx-auto shadow-sm"
        >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 shadow-inner">
            <CheckCircle2 className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{b.confirmed.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {b.confirmed.title}
            </h2>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              {formatMessage(b.confirmed.description, {
                name: coiffeur?.displayName ?? "",
                salon: coiffeur?.salonName ?? "",
              })}
            </p>
          </div>

          {/* Reference badge */}
          <div className="bg-muted/60 dark:bg-muted/30 rounded-xl p-3 inline-block">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              {b.confirmed.reference}
            </p>
            <p className="text-lg font-mono font-bold text-brand-600 dark:text-brand-400">
              {bookingReference}
            </p>
          </div>

          {/* Receipt Breakdown Card */}
          <div className="rounded-2xl border bg-background/60 p-5 text-left space-y-4">
            <div className="flex items-center gap-3 border-b pb-3">
              <CalendarIcon className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">{b.confirmed.dateTime}</p>
                <p className="text-sm font-semibold text-foreground">
                  {formattedDateTimeString}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border-b pb-3">
              <MapPin className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">{b.confirmed.location}</p>
                <p className="text-sm font-semibold text-foreground">
                  {coiffeur?.address}
                </p>
              </div>
            </div>

            {coiffeur?.phone && (
              <div className="flex items-center gap-3 border-b pb-3">
                <Phone className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{b.confirmed.contact}</p>
                  <p className="text-sm font-semibold text-foreground">
                    {coiffeur.phone}
                  </p>
                </div>
              </div>
            )}

            <div>
              <p className="text-xs text-muted-foreground mb-2">{b.confirmed.bookedServices}</p>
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

              <div className="border-t pt-3 mt-3 flex items-center justify-between text-base font-bold">
                <span className="text-foreground">{b.confirmed.total}</span>
                <span className="text-brand-600 dark:text-brand-400">{formatPrice(totalPrice)}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleBookAnother}
              className="flex-1 gap-2"
            >
              <Scissors className="h-4 w-4" />
              {b.confirmed.bookAnother}
            </Button>
            <Button
              type="button"
              onClick={handleGoHome}
              className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-medium"
            >
              {b.confirmed.backHome}
            </Button>
          </div>
        </div>
      ) : (
        /* Date & Time Selection View */
        <div className="space-y-8">
          {/* Step heading */}
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {b.chooseDateTime}
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatMessage(b.chooseDateTimeDescription, {
                name: coiffeur?.displayName ?? "",
              })}
            </p>
          </div>

          {/* Booking Error Banner */}
          {bookingError && (
            <div
              data-testid="booking-error-alert"
              className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30 p-4 flex items-center gap-3 text-sm text-red-600 dark:text-red-400"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{bookingError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Cols: Date & Time Selectors */}
            <div className="lg:col-span-2 space-y-8">
              {/* 1. Date Selector */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                  <h3 className="font-semibold text-foreground text-base">
                    {b.selectDate}
                  </h3>
                </div>

                <div
                  role="radiogroup"
                  aria-label={b.availableDates}
                  className="grid grid-cols-3 sm:grid-cols-7 gap-2"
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
                          "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-150",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                          isSelected
                            ? "border-brand-600 bg-brand-600 text-white shadow-sm font-semibold shadow-brand-200 dark:shadow-none"
                            : "border-border bg-card hover:border-brand-300 dark:hover:border-brand-800 text-foreground",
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
                        <span className="text-lg font-bold leading-tight my-0.5">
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
                  <Clock className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                  <h3 className="font-semibold text-foreground text-base">
                    {b.selectTimeSlot}
                  </h3>
                </div>

                <div className="space-y-5">
                  {timeSlotGroups.map((group) => {
                    const GroupIcon = group.icon;
                    return (
                      <div key={group.period} className="space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          <GroupIcon className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                          <span>{groupLabels[group.period]}</span>
                        </div>

                        <div
                          role="radiogroup"
                          aria-label={`${groupLabels[group.period]} ${b.selectTimeSlot}`}
                          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2"
                        >
                          {group.slots.map((slot) => {
                            const isSelected = selectedTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={`${slot} ${b.slot}`}
                                onClick={() => setSelectedTime(slot)}
                                className={cn(
                                  "py-2.5 px-3 rounded-lg border text-sm font-medium transition-all text-center",
                                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                                  isSelected
                                    ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-200 dark:shadow-none font-semibold"
                                    : "border-border bg-card text-foreground hover:border-brand-300 dark:hover:border-brand-800",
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
              <Card className="max-w-none p-5 space-y-5 border rounded-2xl shadow-sm bg-card">
                <h3 className="font-bold text-base text-foreground pb-2 border-b">
                  {b.bookingSummary}
                </h3>

                {/* Coiffeur preview */}
                <div className="flex items-center gap-3">
                  <Avatar className="h-11 w-11 border-2 border-border/60 shrink-0">
                    {coiffeur?.avatarUrl && (
                      <AvatarImage
                        src={coiffeur.avatarUrl}
                        alt={coiffeur.displayName}
                      />
                    )}
                    <AvatarFallback className="bg-brand-100 text-brand-800 font-semibold dark:bg-brand-950 dark:text-brand-200 text-sm">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {coiffeur?.displayName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {coiffeur?.salonName}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {coiffeur?.address}
                    </p>
                  </div>
                </div>

                {/* Selected Services */}
                <div className="space-y-2 border-t pt-3">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {formatMessage(b.services, {
                      count: selectedServices.length,
                    })}
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {selectedServices.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-foreground truncate pr-2">
                          {service.name}
                        </span>
                        <span className="font-semibold text-foreground shrink-0">
                          {formatPrice(service.priceCents)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selected Date & Time Preview */}
                <div className="border-t pt-3 space-y-1.5">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {b.schedule}
                  </p>
                  {formattedDateTimeString ? (
                    <div className="flex items-center gap-2 text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/30 p-2.5 rounded-lg border border-brand-200 dark:border-brand-900">
                      <CalendarIcon className="h-4 w-4 shrink-0" />
                      <span>{formattedDateTimeString}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic">
                      {b.pickTime}
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="border-t pt-3 space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{b.estDuration}</span>
                    <span className="font-medium text-foreground">
                      {formatDuration(totalDuration)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm font-bold pt-1">
                    <span className="text-foreground">{b.totalPrice}</span>
                    <span className="text-lg text-brand-600 dark:text-brand-400">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Submit button on sidebar */}
                <Button
                  type="button"
                  onClick={handleConfirmBooking}
                  disabled={!selectedDate || !selectedTime || isSubmitting}
                  className="w-full gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium py-3 disabled:opacity-50 disabled:pointer-events-none transition-all shadow-sm"
                >
                  {isSubmitting ? (
                    <span>{b.confirming}</span>
                  ) : (
                    <>
                      <span>{b.bookAppointment}</span>
                      <Sparkles className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </Card>
            </div>
          </div>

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
              onClick={handleConfirmBooking}
              disabled={!selectedDate || !selectedTime || isSubmitting}
              className="gap-2 bg-brand-600 hover:bg-brand-700 text-white font-medium px-8 disabled:opacity-50 disabled:pointer-events-none"
            >
              {isSubmitting ? b.confirming : b.confirmBook}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
