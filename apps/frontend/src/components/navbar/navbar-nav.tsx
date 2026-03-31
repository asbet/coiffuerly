// app/components/navbar/navbar-nav.tsx
import Link from "next/link";
import { Home, Calendar } from "lucide-react";
import { cn } from "@/utils";

export default function NavbarNav({ isMobile }: { isMobile?: boolean }) {
  return (
    <div className={cn(
      "flex items-center",
      isMobile ? "flex-col items-start space-y-2 p-2" : "space-x-8"
    )}>
      <NavItem href="/" icon={<Home className="h-4 w-4" />} isMobile={isMobile}>
        Home
      </NavItem>
      <NavItem href="/book" icon={<Calendar className="h-4 w-4" />} isMobile={isMobile}>
        Book Appointment
      </NavItem>
    </div>
  );
}

function NavItem({
  href,
  icon,
  children,
  isMobile,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  isMobile?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors",
        "text-[hsl(var(--navbar-text))] hover:text-[hsl(var(--navbar-text-hover))] hover:bg-gray-50 dark:hover:bg-gray-800",
        isMobile && "w-full"
      )}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}
