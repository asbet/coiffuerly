"use client";
import { Scissors, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t py-4 text-center text-sm text-gray-500">
      © {new Date().getFullYear()} Coiffuerly
    </footer>
  );
}
