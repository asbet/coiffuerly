import { Star } from "lucide-react";
import { cn } from "@/utils";
import { formatMessage, getMessages, type Messages } from "@/lib/i18n";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  className?: string;
  showScore?: boolean;
  reviewCount?: number;
  messages?: Messages["booking"];
}

export function StarRating({
  rating,
  maxStars = 5,
  className,
  showScore = true,
  reviewCount,
  messages,
}: StarRatingProps) {
  const t = messages ?? getMessages("en").booking;
  const roundedRating = Math.round(rating);

  return (
    <div className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
      <div
        className="flex items-center gap-0.5"
        aria-label={`${rating} out of ${maxStars} stars`}
      >
        {Array.from({ length: maxStars }).map((_, index) => {
          const isFilled = index < roundedRating;
          return (
            <Star
              key={index}
              className={cn(
                "h-4 w-4",
                isFilled
                  ? "fill-amber-400 text-amber-400"
                  : "text-muted-foreground/30",
              )}
              aria-hidden="true"
            />
          );
        })}
      </div>
      {showScore && (
        <span className="font-semibold text-foreground">
          {rating.toFixed(1)}
        </span>
      )}
      {typeof reviewCount === "number" && (
        <span className="text-xs text-muted-foreground">
          {formatMessage(t.reviews, { count: reviewCount })}
        </span>
      )}
    </div>
  );
}
