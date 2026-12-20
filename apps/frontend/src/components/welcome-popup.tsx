"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

export function WelcomePopup() {
  const [isVisible, setIsVisible] = useState(false);
  const { locale } = useParams<{ locale: string }>();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [name, setName] = useState("");

  useEffect(() => {
    // Check if we should show the welcome popup via query param
    const isWelcome = searchParams.get("welcome") === "true";
    if (isWelcome) {
      setIsVisible(true);

      // Remove query param from URL without refreshing
      const params = new URLSearchParams(searchParams.toString());
      params.delete("welcome");
      const newUrl =
        pathname + (params.toString() ? `?${params.toString()}` : "");
      router.replace(newUrl, { scroll: false });

      try {
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          if (user.firstName) {
            setName(user.firstName);
          }
        }
      } catch {
        // ignore JSON parse error
      }

      // Hide after 6 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, [pathname, searchParams, router]);

  const welcomeText =
    locale === "tr"
      ? `Hoş geldin, ${name || "Kullanıcı"}!`
      : `Welcome, ${name || "User"}!`;
  const subText =
    locale === "tr" ? "Giriş başarılı." : "Successfully signed in.";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="pointer-events-none fixed bottom-6 right-6 z-50"
        >
          <div className="flex min-w-[300px] items-center gap-4 rounded-2xl border border-border bg-card/80 p-4 shadow-2xl backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">
                {welcomeText}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3 w-3" />
                {subText}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
