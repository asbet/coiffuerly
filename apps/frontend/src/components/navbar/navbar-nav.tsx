import Link from "next/link";
import { Home, Calendar } from "lucide-react";

import { cn } from "@/utils";

export default function NavbarNav({ isMobile }: { isMobile?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center",
        isMobile ? "flex-col items-start space-y-2 p-2" : "space-x-8",
      )}
    >
      <NavItem href="/" icon={<Home className="h-4 w-4" />} isMobile={isMobile}>
        Home
      </NavItem>
      <NavItem
        href="/book"
        icon={<Calendar className="h-4 w-4" />}
        isMobile={isMobile}
      >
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
        "flex items-center space-x-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        "text-navbar-text hover:bg-accent hover:text-navbar-text-hover",
        isMobile && "w-full",
      )}
    >
      {icon}
      <span>{children}</span>
    </Link>
  );
}
