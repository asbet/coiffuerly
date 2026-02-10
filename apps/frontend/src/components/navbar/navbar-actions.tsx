// app/components/navbar/navbar-actions.tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/ui/button";
import { LanguageSwitcher } from "../language-switcher";
import Link from "next/link";

export default function NavbarActions() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      {/* Theme toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>

      {/* Language */}
      <LanguageSwitcher />

       {/* Auth */}
            <Button variant="ghost" asChild>
              <Link href="/auth/signup">Sign In</Link>
            </Button>

            <Button asChild className="bg-brand-600 hover:bg-brand-700">
              <Link href="/auth/signup">Sign Up</Link>
            </Button>
    </div>
  );
}
