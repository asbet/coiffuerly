"use client";

import { useState } from "react";
import NavbarBrand from "./navbar-brand";
import NavbarNav from "./navbar-nav";
import NavbarActions from "./navbar-actions";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-[hsl(var(--navbar-bg))] border-b border-[hsl(var(--navbar-border))] sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <NavbarBrand />
            <div className="hidden md:block ml-10">
              <NavbarNav />
            </div>
          </div>
          
          <div className="hidden md:block">
            <NavbarActions />
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            <NavbarActions />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500"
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
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[hsl(var(--navbar-bg))] border-t border-[hsl(var(--navbar-border))]">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <div className="flex flex-col space-y-1">
              <NavbarNav isMobile />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
