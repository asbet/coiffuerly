"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

import { Container } from "@/components/layout/container";
import NavbarBrand from "./navbar-brand";
import NavbarNav from "./navbar-nav";
import NavbarActions from "./navbar-actions";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-navbar-border bg-navbar shadow-sm">
      <Container>
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <NavbarBrand />
            <div className="ml-10 hidden md:block">
              <NavbarNav />
            </div>
          </div>

          <div className="hidden md:block">
            <NavbarActions />
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center space-x-2 md:hidden">
            <NavbarActions />
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="border-t border-navbar-border bg-navbar md:hidden">
          <Container>
            <div className="flex flex-col space-y-1 py-3">
              <NavbarNav isMobile />
            </div>
          </Container>
        </div>
      )}
    </nav>
  );
}
