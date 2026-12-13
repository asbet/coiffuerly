// app/components/navbar/navbar-brand.tsx
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Brand from "@/components/brand";

export default function NavbarBrand() {
  const { locale } = useParams<{ locale: string }>();

  return (
    <Link href={locale ? `/${locale}` : "/"} className="flex items-center space-x-2">
      <Brand />
    </Link>
  );
}
