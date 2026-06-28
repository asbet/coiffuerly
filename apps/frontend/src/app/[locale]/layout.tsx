import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import type { ReactNode } from "react";
import Navbar from "@/components/navbar/navbar";
import { Footer } from "@/components/footer";
import { Providers } from "@/components/theme-provider";
import { WelcomePopup } from "@/components/welcome-popup";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Coiffuerly",
  description: "Professional Hair Salon Booking Platform",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <Providers>
          <Navbar />

          <main className="flex-1 flex justify-center items-center">
            {children}
          </main>

          <Footer />
          <WelcomePopup />
        </Providers>
      </body>
    </html>
  );
}
