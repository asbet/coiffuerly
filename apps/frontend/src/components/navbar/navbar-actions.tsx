"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Moon, Sun, Settings, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { useParams, usePathname, useRouter } from "next/navigation";
import { Button } from "@/ui/button";
import Link from "next/link";
import { AUTH_CHANGE_EVENT, notifyAuthChange } from "@/lib/auth-events";
import { getMessages } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";

interface User {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export default function NavbarActions() {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const { locale } = useParams<{ locale: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const t = getMessages(locale);
  const [user, setUser] = useState<User | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const readStoredUser = useCallback(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      setUser(null);
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch (error) {
      console.error("Error parsing stored user data:", error);
      setUser(null);
    }
  }, []);

  // Fix hydration mismatch by only rendering the toggle after mounting.
  // Re-read the session whenever the route changes so a login redirect is
  // reflected immediately in the navbar.
  useEffect(() => {
    setMounted(true);
    readStoredUser();
  }, [readStoredUser, pathname]);

  // Keep multiple tabs/components in sync when the session changes.
  useEffect(() => {
    const syncUser = () => readStoredUser();

    window.addEventListener(AUTH_CHANGE_EVENT, syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, [readStoredUser]);

  // Close the dropdown when clicking outside of it or pressing Escape.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("coiffuerly_user");
    notifyAuthChange();
    setUser(null);
    setIsMenuOpen(false);
    router.push(`/${locale}`);
    router.refresh();
  };

  if (!mounted) {
    return (
      <div className="flex items-center space-x-4">
        <div className="h-10 w-10" /> {/* Placeholder */}
        <div className="hidden md:flex items-center space-x-2">
          <div className="h-10 w-20 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-md" />
        </div>
      </div>
    );
  }

  const fullName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ")
    : "";

  // Generate initials
  const initials = fullName
    ? fullName
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : (user?.email?.charAt(0).toUpperCase() ?? "U");

  return (
    <div className="flex items-center space-x-2 sm:space-x-4">
      <LanguageSwitcher />

      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="ring-offset-background focus-visible:outline-hidden focus-visible:ring-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-10 w-10 text-muted-foreground hover:text-foreground"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <span className="sr-only">{t.navbar.toggleTheme}</span>
        {resolvedTheme === "dark" ? (
          <Moon className="h-5 w-5 transition-all" />
        ) : (
          <Sun className="h-5 w-5 transition-all" />
        )}
      </Button>

      <div className="flex items-center space-x-2">
        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isMenuOpen}
              aria-label={t.navbar.openUserMenu}
              className="h-10 w-10 rounded-full bg-brand-600 dark:bg-brand-500 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-md hover:bg-brand-700 dark:hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors select-none"
            >
              {initials}
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                aria-label={t.common.account}
                className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-lg z-50"
              >
                <div className="border-b border-border px-3 py-2">
                  <p className="truncate text-sm font-semibold">
                    {fullName || t.common.account}
                  </p>
                  {user.email && (
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  )}
                </div>

                <div className="py-1">
                  <Link
                    href={`/${locale}/settings`}
                    role="menuitem"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    <Settings className="h-4 w-4" />
                    {t.common.settings}
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
                  >
                    <LogOut className="h-4 w-4" />
                    {t.common.logout}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Button variant="ghost" asChild className="h-10 px-4 py-2">
            <Link href={`/${locale}/auth/signIn`}>{t.navbar.signIn}</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
