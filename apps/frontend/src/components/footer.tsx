"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { MapPin, Phone, Mail, Instagram, Facebook, Twitter } from "lucide-react";
import Brand from "@/components/brand";
import { getMessages } from "@/lib/i18n";

export function Footer() {
  const { locale } = useParams<{ locale: string }>();
  const t = getMessages(locale);
  const localePrefix = locale ? `/${locale}` : "";

  return (
    <footer className="border-t border-border bg-muted/40 text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="mb-4">
              <Brand />
            </div>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              {t.footer.tagline}
            </p>
            <div className="flex space-x-4">
              <Link
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label={t.footer.instagram}
              >
                <Instagram className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label={t.footer.facebook}
              >
                <Facebook className="h-5 w-5" />
              </Link>
              <Link
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label={t.footer.twitter}
              >
                <Twitter className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">
              {t.footer.services}
            </h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href={`${localePrefix}/book`}
                  className="hover:text-foreground transition-colors"
                >
                  {t.footer.findCoiffeurs}
                </Link>
              </li>
              <li>
                <Link
                  href={`${localePrefix}/book`}
                  className="hover:text-foreground transition-colors"
                >
                  {t.footer.bookAppointments}
                </Link>
              </li>
              <li>
                <Link
                  href={`${localePrefix}/dashboard`}
                  className="hover:text-foreground transition-colors"
                >
                  {t.footer.manageBookings}
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-foreground transition-colors">
                  {t.footer.reviewsRatings}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">
              {t.footer.support}
            </h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="#" className="hover:text-foreground transition-colors">
                  {t.footer.helpCenter}
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-foreground transition-colors">
                  {t.footer.contactUs}
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-foreground transition-colors">
                  {t.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-foreground transition-colors">
                  {t.footer.termsOfService}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-foreground">
              {t.footer.contact}
            </h3>
            <ul className="space-y-3 text-muted-foreground">
              <li className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-primary" />
                <span>{t.footer.address}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-primary" />
                <span>{t.footer.phone}</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-primary" />
                <span>{t.footer.email}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Coiffuerly. {t.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
