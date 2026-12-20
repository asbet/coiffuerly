import { cn } from "@/utils";

/** Reusable class fragments that were previously copy-pasted between components. */

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2";

export const brandText = "text-brand-600 dark:text-brand-400";

export const mutedLink =
  "inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export const bottomBar = "flex items-center justify-between border-t pt-6";

/** Soft selected surface used by cards and service rows. */
export function selectionSurface(isSelected: boolean) {
  return cn(
    "border transition-all duration-200",
    isSelected
      ? "border-brand-600 bg-brand-50/50 dark:bg-brand-950/20"
      : "border-border bg-card hover:border-brand-300 dark:hover:border-brand-800",
  );
}

/** Solid brand surface used by date and time-slot buttons. */
export function solidSelection(isSelected: boolean) {
  return cn(
    "border transition-all duration-200",
    isSelected
      ? "border-brand-600 bg-brand-600 font-semibold text-white shadow-sm"
      : "border-border bg-card text-foreground hover:border-brand-300 dark:hover:border-brand-800",
  );
}

/** Styles shared by the two-column booking summary / form cards. */
export const summaryCard = "space-y-5 rounded-2xl p-5 shadow-sm";

export const compactIconButton =
  "h-8 w-8 rounded-full hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-950";

export const sectionHeading = "space-y-1";
export const sectionTitle =
  "text-xl font-bold tracking-tight text-foreground sm:text-2xl";
export const sectionDescription = "text-sm text-muted-foreground";
