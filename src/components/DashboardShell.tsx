"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, LayoutDashboard, Settings, ArrowLeft } from "lucide-react";
import { useAuth } from "./AuthProvider";
import type { UserRole } from "@/lib/types";

interface NavItem {
  label: string;
  href: string;
}

const navByRole: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Overview & Bookings", href: "/dashboard/customer" },
    { label: "Profile Settings", href: "/profile" },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor" },
    { label: "My Services & Bookings", href: "/dashboard/vendor#services" },
    { label: "Add Service", href: "/dashboard/vendor/add-service" },
    { label: "Subscription", href: "/dashboard/vendor/subscription" },
    { label: "Profile Settings", href: "/profile" },
  ],
  admin: [
    { label: "Overview & Management", href: "/dashboard/admin" },
    { label: "Profile Settings", href: "/profile" },
  ],
};

export default function DashboardShell({
  allowedRole,
  title,
  children,
}: {
  allowedRole: UserRole;
  title: string;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(`/dashboard/${user.role}`);
    }
  }, [user, loading, allowedRole, router]);

  if (loading || !user || user.role !== allowedRole) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
      </div>
    );
  }

  const links = navByRole[allowedRole];

  return (
    <div className="mx-auto grid min-h-[80vh] max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
      {/* Sidebar */}
      <aside className="h-fit rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
        <div className="mb-4 border-b border-rose-100 pb-4">
          <div className="flex items-center gap-2 text-rose-700">
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-sm font-bold uppercase tracking-wider">
              {allowedRole} Panel
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-stone-500">{user.email}</p>
        </div>

        <nav className="space-y-1">
          {links.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-rose-600 text-white shadow-sm"
                    : "text-stone-700 hover:bg-rose-100 hover:text-rose-800"
                }`}
              >
                {item.href === "/profile" && <Settings className="h-4 w-4" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="mt-6 flex items-center gap-1.5 px-3 text-xs font-medium text-stone-500 hover:text-rose-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>
      </aside>

      {/* Main Content */}
      <section className="min-w-0">
        <h1 className="mb-6 text-2xl font-bold text-stone-900">{title}</h1>
        {children}
      </section>
    </div>
  );
}