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
      } catch (e) {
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
          className="fixed bottom-6 right-6 z-50 pointer-events-none"
        >
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-2xl rounded-2xl p-4 flex items-center gap-4 min-w-[300px]">
            <div className="h-10 w-10 rounded-full bg-brand-100 dark:bg-brand-900/50 flex items-center justify-center text-brand-600 dark:text-brand-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-slate-900 dark:text-white text-sm">
                {welcomeText}
              </span>
              <span className="text-slate-500 dark:text-slate-400 text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                {subText}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
