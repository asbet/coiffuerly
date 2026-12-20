import type { ReactNode } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/ui/button";

interface AuthSubmitButtonProps {
  loading: boolean;
  loadingLabel: string;
  children: ReactNode;
}

export function AuthSubmitButton({
  loading,
  loadingLabel,
  children,
}: AuthSubmitButtonProps) {
  return (
    <Button type="submit" className="h-10 w-full shadow-lg" disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {loadingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="h-4 w-4" />
        </>
      )}
    </Button>
  );
}
