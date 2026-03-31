"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { Button } from "@/ui/button";

export function LanguageSwitcher() {
  const { locale } = useParams<{ locale: string }>();
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale(nextLocale: string) {
    router.push(pathname.replace(`/${locale}`, `/${nextLocale}`));
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        size="default"
        variant={locale === "en" ? "default" : "outline"}
        onClick={() => switchLocale("en")}
      >
        EN
      </Button>
      <Button
        size="default"
        variant={locale === "tr" ? "default" : "outline"}
        onClick={() => switchLocale("tr")}
      >
        TR
      </Button>
    </div>
  );
}
