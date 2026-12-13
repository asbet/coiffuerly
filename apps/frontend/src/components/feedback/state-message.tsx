import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/utils";

const tones = {
  error: {
    panel: "border-destructive/30 bg-destructive/5",
    icon: "bg-destructive/10 text-destructive",
  },
  muted: {
    panel: "border-border bg-card",
    icon: "bg-muted text-muted-foreground",
  },
  success: {
    panel: "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/20",
    icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
} as const;

const sizes = {
  sm: {
    panel: "space-y-4 rounded-xl p-8",
    icon: "h-12 w-12",
    iconSize: "h-6 w-6",
    title: "text-lg",
  },
  lg: {
    panel: "space-y-4 rounded-2xl p-12",
    icon: "h-16 w-16",
    iconSize: "h-8 w-8",
    title: "text-xl",
  },
} as const;

interface StateMessageProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
  className?: string;
  testId?: string;
}

/** Shared empty / error state used by the booking flow. */
export function StateMessage({
  icon: Icon,
  title,
  description,
  action,
  tone = "muted",
  size = "sm",
  className,
  testId,
}: StateMessageProps) {
  const toneStyles = tones[tone];
  const sizeStyles = sizes[size];

  return (
    <div
      data-testid={testId}
      role={tone === "error" ? "alert" : undefined}
      className={cn(
        "mx-auto max-w-lg border text-center",
        toneStyles.panel,
        sizeStyles.panel,
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto flex items-center justify-center rounded-full",
          toneStyles.icon,
          sizeStyles.icon,
        )}
      >
        <Icon className={sizeStyles.iconSize} />
      </div>

      <div className="space-y-1">
        <h3 className={cn("font-semibold text-foreground", sizeStyles.title)}>
          {title}
        </h3>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>

      {action}
    </div>
  );
}
