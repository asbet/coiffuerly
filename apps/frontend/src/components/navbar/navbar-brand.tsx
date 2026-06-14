// app/components/navbar/navbar-brand.tsx
import Link from "next/link";
import { Scissors } from "lucide-react";
import Brand from "@/components/brand";

export default function NavbarBrand() {
  return (
    <Link href="/" className="flex items-center space-x-2">
      <Brand />
    </Link>
  );
}
