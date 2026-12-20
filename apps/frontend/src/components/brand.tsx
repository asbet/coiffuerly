import { Scissors } from "lucide-react";
import { cn } from "@/utils";

const sizes = {
  sm: { icon: "h-5 w-5", text: "text-lg" },
  md: { icon: "h-8 w-8", text: "text-xl" },
  lg: { icon: "h-10 w-10", text: "text-2xl" },
} as const;

interface BrandProps {
  size?: keyof typeof sizes;
  className?: string;
}

export default function Brand({ size = "md", className }: BrandProps) {
  return (
    <div
      className={cn(
        "flex items-center space-x-2 font-bold text-brand",
        className,
      )}
    >
      <Scissors className={sizes[size].icon} />
      <span className={sizes[size].text}>Coiffuerly</span>
    </div>
  );
}
