// app/components/navbar/navbar-nav.tsx
import Link from "next/link";
import { Home, Calendar } from "lucide-react";

export default function NavbarNav() {
  return (
    <div className="hidden md:flex items-center gap-6">
      <NavItem href="/" icon={<Home className="h-4 w-4" />}>
        Home
      </NavItem>
      <NavItem href="/book" icon={<Calendar className="h-4 w-4" />}>
        Book
      </NavItem>
    </div>
  );
}

function NavItem({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-brand-600 dark:text-gray-300 dark:hover:text-brand-400 transition-colors"
    >
      {icon}
      {children}
    </Link>
  );
}
