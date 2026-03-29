/**
 * @description Container component for layout
 * @param children - ReactNode
 * @returns JSX.Element
 *
 * Auth pages ❌ don’t use it
 * Marketing / dashboard pages ✅ use it
 *
 * <Container>
 *   <HomePage />
 * </Container>
 */

"use client";

import { ReactNode } from "react";

export function Container({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-7xl px-4 py-8">{children}</div>;
}
