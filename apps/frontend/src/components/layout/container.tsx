import type { ReactNode } from "react";

import { cn } from "@/utils";

const widths = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-5xl",
  xl: "max-w-7xl",
} as const;

interface ContainerProps {
  children: ReactNode;
  /** Max content width. Defaults to the marketing/navbar width (`xl`). */
  size?: keyof typeof widths;
  className?: string;
}

/**
 * Shared horizontal page container.
 *
 * Use `size` for the max width and add vertical spacing/padding through
 * `className` so each page keeps its own rhythm.
 */
export function Container({
  children,
  size = "xl",
  className,
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        widths[size],
        className,
      )}
    >
      {children}
    </div>
  );
}
