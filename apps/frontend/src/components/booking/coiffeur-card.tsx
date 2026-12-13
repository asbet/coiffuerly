"use client";

import * as React from "react";
import type { Coiffeur } from "@repo/types";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { StarRating } from "./star-rating";
import { ServiceBadges } from "./service-badges";
import { MapPin, Phone, Mail, CheckCircle2 } from "lucide-react";
import { cn } from "@/utils";
import { formatMessage, getMessages, type Messages } from "@/lib/i18n";

interface CoiffeurCardProps {
  coiffeur: Coiffeur;
  isSelected: boolean;
  onSelect: (coiffeurId: string) => void;
  messages?: Messages["booking"];
}

export function CoiffeurCard({
  coiffeur,
  isSelected,
  onSelect,
  messages,
}: CoiffeurCardProps) {
  const t = messages ?? getMessages("en").booking;
  const initials =
    coiffeur.displayName
      .split(" ")
      .map((part) => part[0])
      .filter(Boolean)
      .join("")
      .toUpperCase()
      .slice(0, 2) || "C";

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
        "relative max-w-none cursor-pointer transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        isSelected
          ? "border-brand-600 ring-2 ring-brand-600 bg-brand-50/40 dark:bg-brand-950/20 shadow-md"
          : "border-border hover:border-brand-300 dark:hover:border-brand-800 bg-card",
      )}
    >
      {isSelected && (
        <div className="absolute right-3 top-3 text-brand-600 dark:text-brand-400">
          <CheckCircle2 className="h-5 w-5 fill-brand-600 text-white dark:fill-brand-500" />
        </div>
      )}

      <CardHeader className="p-5 pb-3">
        <div className="flex items-start gap-3.5">
          <Avatar className="h-14 w-14 border-2 border-border/60">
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

          <div className="min-w-0 flex-1 pr-6">
            <h3 className="font-semibold text-base sm:text-lg text-foreground truncate">
              {coiffeur.displayName}
            </h3>
            <p className="text-sm font-medium text-muted-foreground truncate">
              {coiffeur.salonName}
            </p>
            <div className="mt-1">
              <StarRating
                rating={coiffeur.ratingAvg}
                reviewCount={coiffeur.reviewCount}
                messages={t}
              />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 pt-0 space-y-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" />
          <span className="truncate">{coiffeur.address}</span>
        </div>

        <ServiceBadges services={coiffeur.services} />
      </CardContent>

      <CardFooter className="p-5 pt-0 flex items-center justify-between border-t border-border/40 mt-3 pt-3">
        <div className="text-sm font-semibold tracking-wider text-brand-700 dark:text-brand-400">
          <span aria-label={formatMessage(t.priceLevel, { level: coiffeur.priceLevel })}>
            {priceLevelString}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {coiffeur.phone && (
            <Button
              asChild
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full hover:bg-brand-50 hover:text-brand-600 hover:border-brand-300 dark:hover:bg-brand-950"
            >
              <a
                href={`tel:${coiffeur.phone}`}
                aria-label={formatMessage(t.call, { name: coiffeur.displayName })}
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
              className="h-8 w-8 rounded-full hover:bg-brand-50 hover:text-brand-600 hover:border-brand-300 dark:hover:bg-brand-950"
            >
              <a
                href={`mailto:${coiffeur.contactEmail}`}
                aria-label={formatMessage(t.email, { name: coiffeur.displayName })}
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

