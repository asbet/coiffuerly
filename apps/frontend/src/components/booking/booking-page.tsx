"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import Brand from "@/components/brand";
import { Container } from "@/components/layout/container";
import { BookingSteps } from "@/components/booking/booking-steps";
import { mutedLink } from "@/lib/ui";
import { Button } from "@/ui/button";
import { cn } from "@/utils";

interface BookingHeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  backLabel: string;
  backAriaLabel?: string;
}

export function BookingHeader({
  showBack = true,
  onBack,
  backLabel,
  backAriaLabel,
}: BookingHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b pb-4">
      {showBack ? (
        <button
          type="button"
          onClick={onBack}
          className={mutedLink}
          aria-label={backAriaLabel ?? backLabel}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </button>
      ) : (
        <div />
      )}

      <Brand size="sm" />
    </header>
  );
}

interface BookingFooterProps {
  onPrevious: () => void;
  previousLabel?: string;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  isNextLoading?: boolean;
  loadingLabel?: string;
  nextIcon?: boolean;
}

export function BookingFooter({
  onPrevious,
  previousLabel = "Previous",
  onNext,
  nextLabel = "Next",
  nextDisabled = false,
  isNextLoading = false,
  loadingLabel = "Loading...",
  nextIcon = true,
}: BookingFooterProps) {
  return (
    <div className="flex items-center justify-between border-t pt-6">
      <Button
        type="button"
        variant="outline"
        onClick={onPrevious}
        className="gap-2"
      >
        <ArrowLeft className="h-4 w-4" />
        {previousLabel}
      </Button>

      <Button
        type="button"
        onClick={onNext}
        disabled={nextDisabled || isNextLoading}
        className={cn(
          "gap-2 px-8",
          isNextLoading && "pointer-events-none opacity-50",
        )}
      >
        {isNextLoading ? loadingLabel : nextLabel}
        {nextIcon && !isNextLoading ? <ArrowRight className="h-4 w-4" /> : null}
      </Button>
    </div>
  );
}

interface BookingPageProps {
  currentStep: number;
  children: ReactNode;
  footer?: ReactNode;
  showBack?: boolean;
  onBack?: () => void;
  backLabel: string;
  backAriaLabel?: string;
}

/** Shared shell for all three booking steps. */
export function BookingPage({
  currentStep,
  children,
  footer,
  showBack,
  onBack,
  backLabel,
  backAriaLabel,
}: BookingPageProps) {
  return (
    <Container size="lg" className="space-y-8 py-8">
      <BookingHeader
        showBack={showBack}
        onBack={onBack}
        backLabel={backLabel}
        backAriaLabel={backAriaLabel}
      />
      <BookingSteps currentStep={currentStep} />
      {children}
      {footer}
    </Container>
  );
}
