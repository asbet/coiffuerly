"use client";

import * as React from "react";
import type { Coiffeur } from "@repo/types";
import { CoiffeurCard } from "./coiffeur-card";
import { Skeleton } from "@/ui/skeleton";
import { Button } from "@/ui/button";
import { AlertCircle, RotateCcw, Store } from "lucide-react";
import { Card } from "@/ui/card";
import { getMessages, type Messages } from "@/lib/i18n";

interface CoiffeurListProps {
  coiffeurs: Coiffeur[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error: Error | string | null;
  onRetry: () => void;
  messages?: Messages["booking"];
}

export function CoiffeurList({
  coiffeurs,
  selectedId,
  onSelect,
  isLoading,
  error,
  onRetry,
  messages,
}: CoiffeurListProps) {
  const t = messages ?? getMessages("en").booking;

  // 1. Loading State
  if (isLoading) {
    return (
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        data-testid="coiffeurs-loading"
        aria-busy="true"
        aria-label={t.loadingCoiffeurs}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="max-w-none p-5 space-y-4">
            <div className="flex items-start gap-3.5">
              <Skeleton className="h-14 w-14 rounded-full shrink-0" />
              <div className="space-y-2 flex-1">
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
            <div className="pt-2 border-t flex justify-between items-center">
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
        : error?.message || t.errors.loadCoiffeurs;

    return (
      <div
        className="rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center space-y-4 max-w-lg mx-auto my-8"
        data-testid="coiffeurs-error"
        role="alert"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-lg text-foreground">
            {t.somethingWentWrong}
          </h3>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
        </div>
        <Button
          onClick={onRetry}
          variant="outline"
          className="gap-2 border-destructive/40 text-destructive hover:bg-destructive/10"
        >
          <RotateCcw className="h-4 w-4" />
          {t.retry}
        </Button>
      </div>
    );
  }

  // 3. Empty State
  if (!coiffeurs || coiffeurs.length === 0) {
    return (
      <div
        className="rounded-xl border border-dashed border-border p-12 text-center space-y-3 max-w-md mx-auto my-8"
        data-testid="coiffeurs-empty"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Store className="h-6 w-6" />
        </div>
        <h3 className="font-semibold text-lg text-foreground">
          {t.noCoiffeurs}
        </h3>
        <p className="text-sm text-muted-foreground">
          {t.noCoiffeursHint}
        </p>
      </div>
    );
  }

  // 4. List State
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      data-testid="coiffeurs-grid"
    >
      {coiffeurs.map((coiffeur) => (
        <CoiffeurCard
          key={coiffeur.id}
          coiffeur={coiffeur}
          isSelected={selectedId === coiffeur.id}
          onSelect={onSelect}
          messages={t}
        />
      ))}
    </div>
  );
}

