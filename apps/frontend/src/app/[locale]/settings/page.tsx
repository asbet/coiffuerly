"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowLeft, Globe, Palette, User } from "lucide-react";

import { Button } from "@/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/ui/card";
import { SegmentedControl } from "@/ui/segmented-control";
import { getMessages } from "@/lib/i18n";

interface StoredUser {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export default function SettingsPage() {
  const { locale } = useParams<{ locale: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const t = getMessages(locale);

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    setMounted(true);

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing stored user data:", error);
      }
    }
  }, []);

  const switchLocale = (nextLocale: string) => {
    if (nextLocale === locale) return;

    const segments = pathname.split("/");
    if (segments[1] === locale) {
      segments[1] = nextLocale;
      router.push(segments.join("/") || `/${nextLocale}`);
    } else {
      router.push(`/${nextLocale}${pathname}`);
    }
  };

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : "";

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <div>
        <Button asChild variant="ghost" className="-ml-2 mb-2 gap-2">
          <Link href={`/${locale}`}>
            <ArrowLeft className="h-4 w-4" />
            {t.common.back}
          </Link>
        </Button>

        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t.settings.title}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t.settings.description}
        </p>
      </div>

      <Card className="max-w-none">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            <CardTitle>{t.settings.appearance}</CardTitle>
          </div>
          <CardDescription>
            {t.settings.appearanceDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SegmentedControl
            options={[
              { label: t.settings.light, value: "light" },
              { label: t.settings.dark, value: "dark" },
              { label: t.settings.system, value: "system" },
            ]}
            value={mounted ? (theme ?? "system") : "system"}
            onChange={setTheme}
          />
        </CardContent>
      </Card>

      <Card className="max-w-none">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" />
            <CardTitle>{t.settings.language}</CardTitle>
          </div>
          <CardDescription>
            {t.settings.languageDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SegmentedControl
            options={[
              { label: "English", value: "en" },
              { label: "Türkçe", value: "tr" },
            ]}
            value={locale}
            onChange={switchLocale}
          />
        </CardContent>
      </Card>

      <Card className="max-w-none">
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle>{t.settings.account}</CardTitle>
          </div>
          <CardDescription>
            {t.settings.accountDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">{t.settings.name}</span>
            <span className="font-medium text-foreground">
              {displayName || t.common.notSignedIn}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">{t.settings.email}</span>
            <span className="truncate font-medium text-foreground">
              {user?.email || "—"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
