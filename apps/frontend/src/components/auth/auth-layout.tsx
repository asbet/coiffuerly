import type { ReactNode } from "react";

import Link from "next/link";

import Brand from "@/components/brand";
import { Alert, AlertDescription } from "@/ui/alert";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/card";
import { cn } from "@/utils";

interface AuthLayoutProps {
  title?: string;
  /** Rendered under the brand logo, e.g. the sign-in / sign-up toggle. */
  headerExtra?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  contentClassName?: string;
  /** Adds the decorative blurred circles used by the combined auth page. */
  decorative?: boolean;
}

export function AuthLayout({
  title,
  headerExtra,
  children,
  footer,
  contentClassName,
  decorative = false,
}: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center p-4 auth-gradient">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-slate-100/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/10" />

      <Card className="glass-card w-full max-w-md">
        <CardHeader className="space-y-4 pb-2 text-center">
          <Brand />
          {title ? (
            <CardTitle className="text-2xl font-bold tracking-tight">
              {title}
            </CardTitle>
          ) : null}
          {headerExtra}
        </CardHeader>

        <CardContent className={cn("pt-4", contentClassName)}>
          {children}
        </CardContent>

        {footer ? (
          <CardFooter className="flex flex-col space-y-4 rounded-b-xl border-t border-border bg-muted/30 p-6">
            {footer}
          </CardFooter>
        ) : null}
      </Card>

      {decorative ? (
        <>
          <div className="pointer-events-none absolute left-0 top-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-200/30 blur-3xl dark:bg-brand-900/10" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 translate-x-1/2 translate-y-1/2 rounded-full bg-brand-300/20 blur-3xl dark:bg-brand-800/10" />
        </>
      ) : null}
    </div>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <Alert variant="destructive" className="mb-6">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

interface AuthFooterLinkProps {
  prompt: string;
  href: string;
  label: string;
}

export function AuthFooterLink({ prompt, href, label }: AuthFooterLinkProps) {
  return (
    <div className="text-center text-sm text-muted-foreground">
      {prompt}{" "}
      <Link
        href={href}
        className="font-semibold text-brand transition-colors hover:underline"
      >
        {label}
      </Link>
    </div>
  );
}
