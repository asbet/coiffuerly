// app/components/navbar/navbar-brand.tsx
import Link from "next/link";
import { Scissors } from "lucide-react";

export default function NavbarBrand() {
  return (
    <Link href="/" className="flex items-center space-x-2">
      <Scissors className="h-8 w-8 text-brand-600 dark:text-brand-400" />
      <span className="text-xl font-bold text-gray-900 dark:text-white">
        SalonBook
      </span>
    </Link>
  );
}
