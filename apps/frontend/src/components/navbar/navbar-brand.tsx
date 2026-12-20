import Link from "next/link";

import Brand from "@/components/brand";

export default function NavbarBrand() {
  return (
    <Link href="/" className="flex items-center">
      <Brand />
    </Link>
  );
}
