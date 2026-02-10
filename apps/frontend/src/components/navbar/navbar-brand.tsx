// app/components/navbar/navbar-brand.tsx
import Link from "next/link";
import { Scissors } from "lucide-react";

export default function NavbarBrand() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Scissors className="h-7 w-7 text-brand-600 dark:text-brand-400" />
      <span className="text-lg font-semibold text-gray-900 dark:text-white">
        Coiffuerly
      </span>
    </Link>
  );
}
