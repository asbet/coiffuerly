"use client";

import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Twitter,
} from "lucide-react";

import Brand from "@/components/brand";
import { Container } from "@/components/layout/container";

const serviceLinks = [
  { label: "Find Coiffeurs", href: "/book" },
  { label: "Book Appointments", href: "/book" },
  { label: "Manage Bookings", href: "/dashboard" },
  { label: "Reviews & Ratings", href: "#" },
];

const supportLinks = [
  { label: "Help Center", href: "#" },
  { label: "Contact Us", href: "#" },
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
];

const socialLinks = [
  { label: "Instagram", href: "#", icon: Instagram },
  { label: "Facebook", href: "#", icon: Facebook },
  { label: "Twitter", href: "#", icon: Twitter },
];

const contactItems = [
  { icon: MapPin, value: "123 Beauty Street, City" },
  { icon: Phone, value: "+1 (555) 123-4567" },
  { icon: Mail, value: "hello@coiffuerly.com" },
];

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="transition-colors hover:text-foreground">
      {children}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40 text-foreground">
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="mb-4">
              <Brand />
            </div>
            <p className="mb-4 leading-relaxed text-muted-foreground">
              The easiest way to book your perfect haircut with top-rated
              coiffeurs in your area.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="text-muted-foreground transition-colors hover:text-primary"
                  aria-label={label}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-foreground">Services</h3>
            <ul className="space-y-2 text-muted-foreground">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-foreground">Support</h3>
            <ul className="space-y-2 text-muted-foreground">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-semibold text-foreground">Contact</h3>
            <ul className="space-y-3 text-muted-foreground">
              {contactItems.map(({ icon: Icon, value }) => (
                <li key={value} className="flex items-center space-x-2">
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8 text-center text-muted-foreground">
          <p>© {new Date().getFullYear()} Coiffuerly. All rights reserved.</p>
        </div>
      </Container>
    </footer>
  );
}
