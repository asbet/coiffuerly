/** Shared formatting helpers used across the booking flow and navbar. */

const CURRENCY_SYMBOL = "$";

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (remaining === 0) return `${hours}h`;
  return `${hours}h ${remaining}min`;
}

export function formatPrice(priceCents: number): string {
  return `${CURRENCY_SYMBOL}${(priceCents / 100).toFixed(0)}`;
}

/**
 * Builds up to two uppercase initials from a display name or e-mail.
 * Returns `fallback` when the value is empty.
 */
export function getInitials(value?: string | null, fallback = ""): string {
  const initials = (value ?? "")
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .filter(Boolean)
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return initials || fallback;
}
