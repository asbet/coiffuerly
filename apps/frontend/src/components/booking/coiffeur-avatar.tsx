import type { Coiffeur } from "@repo/types";

import { getInitials } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/ui/avatar";
import { cn } from "@/utils";

const sizes = {
  sm: "h-11 w-11",
  md: "h-12 w-12",
  lg: "h-14 w-14",
} as const;

interface CoiffeurAvatarProps {
  coiffeur: Pick<Coiffeur, "displayName" | "avatarUrl">;
  size?: keyof typeof sizes;
  className?: string;
}

export function CoiffeurAvatar({
  coiffeur,
  size = "md",
  className,
}: CoiffeurAvatarProps) {
  return (
    <Avatar className={cn("border-2 border-border/60", sizes[size], className)}>
      {coiffeur.avatarUrl ? (
        <AvatarImage src={coiffeur.avatarUrl} alt={coiffeur.displayName} />
      ) : null}
      <AvatarFallback className="bg-brand-100 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200">
        {getInitials(coiffeur.displayName, "C")}
      </AvatarFallback>
    </Avatar>
  );
}
