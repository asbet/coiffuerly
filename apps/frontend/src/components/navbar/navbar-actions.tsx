"use client";

import { useState, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/ui/button";
import Link from "next/link";

export default function NavbarActions() {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  // Fix hydration mismatch by only rendering the toggle after mounting
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center space-x-4">
        <div className="h-10 w-10" /> {/* Placeholder */}
        <div className="hidden md:flex items-center space-x-2">
          <div className="h-10 w-20 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-md" />
          <div className="h-10 w-24 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-md" />
        </div>
      </div>
    );
  }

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

      <div className="hidden md:flex items-center space-x-2">
        <Button variant="ghost" asChild className="h-10 px-4 py-2">
          <Link href="/auth">Sign In</Link>
        </Button>
        <Button asChild className="h-10 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white border-0">
          <Link href="/auth">Get Started</Link>
        </Button>
      </div>
    </div>
  );
}
