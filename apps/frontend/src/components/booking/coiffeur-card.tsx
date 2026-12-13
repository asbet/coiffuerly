"use client";

import * as React from "react";
import type { Coiffeur } from "@repo/types";
import { Card, CardHeader, CardContent, CardFooter } from "@/ui/card";
import { Button } from "@/ui/button";
import { StarRating } from "./star-rating";
import { ServiceBadges } from "./service-badges";
import { CoiffeurAvatar } from "./coiffeur-avatar";
import { MapPin, Phone, Mail, CheckCircle2 } from "lucide-react";
import {
  brandText,
  compactIconButton,
  focusRing,
  selectionSurface,
} from "@/lib/ui";
import { cn } from "@/utils";

interface CoiffeurCardProps {
  coiffeur: Coiffeur;
  isSelected: boolean;
  onSelect: (coiffeurId: string) => void;
}

export function CoiffeurCard({
  coiffeur,
  isSelected,
  onSelect,
}: CoiffeurCardProps) {
  const priceLevelString = "$".repeat(
    Math.max(1, Math.min(4, coiffeur.priceLevel || 2)),
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(coiffeur.id);
    }
  };

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={() => onSelect(coiffeur.id)}
      onKeyDown={handleKeyDown}
      className={cn(
        "relative cursor-pointer transition-all duration-200 hover:shadow-md",
        focusRing,
        selectionSurface(isSelected),
        isSelected && "ring-2 ring-brand-600 shadow-md",
      )}
    >
      {isSelected && (
        <div className={cn("absolute right-3 top-3", brandText)}>
          <CheckCircle2 className="h-5 w-5 fill-brand-600 text-white dark:fill-brand-500" />
        </div>
      )}

      <CardHeader className="p-5 pb-3">
        <div className="flex items-start gap-3.5">
          <CoiffeurAvatar coiffeur={coiffeur} size="lg" />

          <div className="min-w-0 flex-1 pr-6">
            <h3 className="truncate text-base font-semibold text-foreground sm:text-lg">
              {coiffeur.displayName}
            </h3>
            <p className="truncate text-sm font-medium text-muted-foreground">
              {coiffeur.salonName}
            </p>
            <div className="mt-1">
              <StarRating
                rating={coiffeur.ratingAvg}
                reviewCount={coiffeur.reviewCount}
              />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-5 pt-0">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className={cn("h-3.5 w-3.5 shrink-0", brandText)} />
          <span className="truncate">{coiffeur.address}</span>
        </div>

        <ServiceBadges services={coiffeur.services} />
      </CardContent>

      <CardFooter className="mt-3 flex items-center justify-between border-t border-border/40 p-5 pt-3">
        <div className="text-sm font-semibold tracking-wider text-brand-700 dark:text-brand-400">
          <span aria-label={`Price level: ${coiffeur.priceLevel} of 4`}>
            {priceLevelString}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {coiffeur.phone && (
            <Button
              asChild
              variant="outline"
              size="icon"
              className={compactIconButton}
            >
              <a
                href={`tel:${coiffeur.phone}`}
                aria-label={`Call ${coiffeur.displayName}`}
                onClick={(e) => e.stopPropagation()}
              >
                <Phone className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}

          {coiffeur.contactEmail && (
            <Button
              asChild
              variant="outline"
              size="icon"
              className={compactIconButton}
            >
              <a
                href={`mailto:${coiffeur.contactEmail}`}
                aria-label={`Email ${coiffeur.displayName}`}
                onClick={(e) => e.stopPropagation()}
              >
                <Mail className="h-3.5 w-3.5" />
              </a>
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
