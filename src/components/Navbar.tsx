"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, LogOut, LayoutDashboard, Settings, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "./AuthProvider";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "vendor"
      ? "/dashboard/vendor"
      : "/dashboard/customer";

  const handleLogout = async () => {
    try {
      await logout();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully");
      router.push("/");
    } catch {
      toast.error("Failed to logout");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-rose-700">
          <Heart className="h-6 w-6 fill-rose-600 text-rose-600" />
          <span className="tracking-tight">WedPlan</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm font-medium text-stone-700 transition hover:text-rose-600">
            Home
          </Link>
          <Link href="/services" className="text-sm font-medium text-stone-700 transition hover:text-rose-600">
            Browse Services
          </Link>

          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-rose-100" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-rose-200 bg-rose-50/60 px-3 py-1.5 text-sm font-medium text-stone-800 transition hover:bg-rose-100"
              >
                <img
                  src={
                    user.image ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=be123c&color=fff`
                  }
                  alt={user.name}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span className="max-w-[120px] truncate">{user.name}</span>
              </button>

              {dropdownOpen && (
                <div
                  onMouseLeave={() => setDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-rose-100 bg-white p-2 shadow-lg"
                >
                  <div className="border-b border-stone-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-stone-900">{user.name}</p>
                    <p className="truncate text-xs capitalize text-rose-600">{user.role}</p>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-700 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Settings className="h-4 w-4" />
                    Profile Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 text-sm font-medium text-stone-700 transition hover:text-rose-600"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-rose-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700"
              >
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-stone-700 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-rose-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link href="/" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-stone-700">
              Home
            </Link>
            <Link href="/services" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-stone-700">
              Browse Services
            </Link>
            {user ? (
              <>
                <Link href={dashboardHref} onClick={() => setMobileOpen(false)} className="text-sm font-medium text-rose-700">
                  Dashboard ({user.role})
                </Link>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-stone-700">
                  Profile Settings
                </Link>
                <button onClick={handleLogout} className="text-left text-sm font-medium text-red-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/sign-in" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-stone-700">
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setMobileOpen(false)}
                  className="inline-block w-fit rounded-full bg-rose-600 px-5 py-2 text-sm font-medium text-white"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}