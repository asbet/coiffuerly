import { Badge } from "@/ui/badge";
import type { Service } from "@repo/types";

interface ServiceBadgesProps {
  services: Service[];
  className?: string;
}

export function ServiceBadges({ services, className }: ServiceBadgesProps) {
  const displayed = services.slice(0, 2);
  const remaining = Math.max(0, services.length - 2);

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-1.5">
        {displayed.map((service) => (
          <Badge
            key={service.id}
            variant="secondary"
            className="text-xs font-medium"
          >
            {service.name}
          </Badge>
        ))}
        {remaining > 0 && (
          <Badge
            variant="outline"
            className="text-xs font-medium text-muted-foreground"
          >
            +{remaining}
          </Badge>
        )}
      </div>
    </div>
  );
}

