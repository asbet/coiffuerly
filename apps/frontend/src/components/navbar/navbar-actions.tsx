"use client";

import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useParams } from "next/navigation";
import { Button } from "@/ui/button";
import Link from "next/link";

interface User {
  firstName: string;
  lastName: string;
}

export default function NavbarActions() {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();
  const { locale } = useParams<{ locale: string }>();
  const [user, setUser] = useState<User | null>(null);

  // Fix hydration mismatch by only rendering the toggle after mounting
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

  // Generate initials
  const initials = user
    ? `${(user.firstName || "").charAt(0)}${(user.lastName || "").charAt(0)}`.toUpperCase()
    : "";

  return (
    <div className="flex items-center space-x-4">
      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="ring-offset-background focus-visible:outline-hidden focus-visible:ring-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-10 w-10 text-gray-600 dark:text-gray-300"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <span className="sr-only">Toggle theme</span>
        {resolvedTheme === "dark" ? (
          <Moon className="h-5 w-5 transition-all" />
        ) : (
          <Sun className="h-5 w-5 transition-all" />
        )}
      </Button>

      <div className="flex items-center space-x-2">
        {user ? (
          <div className="h-10 w-10 rounded-full bg-brand-600 dark:bg-brand-500 text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-md hover:bg-brand-700 transition-colors select-none">
            {initials}
          </div>
        ) : (
          <Button variant="ghost" asChild className="h-10 px-4 py-2">
            <Link href={`/${locale}/auth/signIn`}>Sign In</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
