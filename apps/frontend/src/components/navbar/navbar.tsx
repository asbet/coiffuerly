// app/components/navbar/Navbar.tsx
import NavbarBrand from "./navbar-brand";
import NavbarNav from "./navbar-nav";
import NavbarActions from "./navbar-actions";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b bg-white dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center justify-between">
          {/* Left */}
          <NavbarBrand />

          {/* Center */}
          <NavbarNav />

          {/* Right */}
          <NavbarActions />
        </div>
      </div>
    </nav>
  );
}
