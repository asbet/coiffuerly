"use client";

import * as React from "react";
import type { Coiffeur } from "@repo/types";
import { CoiffeurCard } from "./coiffeur-card";
import { Skeleton } from "@/ui/skeleton";
import { Button } from "@/ui/button";
import { AlertCircle, RotateCcw, Store } from "lucide-react";
import { Card } from "@/ui/card";
import { StateMessage } from "@/components/feedback/state-message";

interface CoiffeurListProps {
  coiffeurs: Coiffeur[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error: Error | string | null;
  onRetry: () => void;
}

export function CoiffeurList({
  coiffeurs,
  selectedId,
  onSelect,
  isLoading,
  error,
  onRetry,
}: CoiffeurListProps) {
  // 1. Loading State
  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        data-testid="coiffeurs-loading"
        aria-busy="true"
        aria-label="Loading coiffeurs"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="space-y-4 p-5">
            <div className="flex items-start gap-3.5">
              <Skeleton className="h-14 w-14 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex items-center justify-between border-t pt-2">
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-8 w-16 rounded-full" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // 2. Error State
  if (error) {
    const errorMessage =
      typeof error === "string"
        ? error
        : error?.message || "Failed to load coiffeurs. Please try again.";

    return (
      <StateMessage
        testId="coiffeurs-error"
        icon={AlertCircle}
        tone="error"
        title="Something went wrong"
        description={errorMessage}
        action={
          <Button
            onClick={onRetry}
            variant="outline"
            className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            <RotateCcw className="h-4 w-4" />
            Retry
          </Button>
        }
      />
    );
  }

  // 3. Empty State
  if (!coiffeurs || coiffeurs.length === 0) {
    return (
      <StateMessage
        testId="coiffeurs-empty"
        icon={Store}
        title="No coiffeurs available yet"
        description="Please check back later or try refreshing the page."
        className="max-w-md border-dashed p-12"
      />
    );
  }

  // 4. List State
  return (
    <div
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      data-testid="coiffeurs-grid"
    >
      {coiffeurs.map((coiffeur) => (
        <CoiffeurCard
          key={coiffeur.id}
          coiffeur={coiffeur}
          isSelected={selectedId === coiffeur.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
