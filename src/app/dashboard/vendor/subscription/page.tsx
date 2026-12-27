"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Loader2, Star } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import DashboardShell from "@/components/DashboardShell";

export default function VendorSubscriptionPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const isPremium = user?.subscriptionPlan === "premium";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const res = await api.post("/api/payments/create-checkout-session");
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Failed to start checkout");
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Stripe checkout is not configured yet";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell allowedRole="vendor" title="Subscription Plans">
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <div className="rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
          <h2 className="text-xl font-bold text-stone-900">Free Plan</h2>
          <p className="mt-2 text-3xl font-bold text-stone-900">
            $0 <span className="text-sm font-normal text-stone-500">/ month</span>
          </p>
          <ul className="mt-6 space-y-3 text-sm text-stone-600">
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Maximum 3 Active Services</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Basic Vendor Dashboard</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Booking Request Management</li>
          </ul>
          <button
            disabled
            className="mt-8 w-full rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-500"
          >
            {isPremium ? "Included" : "Current Plan"}
          </button>
        </div>

        {/* Premium Plan */}
        <div className="relative rounded-2xl border-2 border-rose-500 bg-rose-50/40 p-7 shadow-sm">
          <span className="absolute right-5 top-5 flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
            <Star className="h-3 w-3 fill-white" /> Recommended
          </span>
          <h2 className="text-xl font-bold text-stone-900">Premium Plan</h2>
          <p className="mt-2 text-3xl font-bold text-rose-700">
            $29 <span className="text-sm font-normal text-stone-500">/ month</span>
          </p>
          <ul className="mt-6 space-y-3 text-sm text-stone-700">
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-rose-600" /> Unlimited Active Services</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-rose-600" /> Premium Vendor Badge</li>
            <li className="flex items-center gap-2"><Check className="h-4 w-4 text-rose-600" /> All Free Plan Features</li>
          </ul>

          {isPremium ? (
            <button
              disabled
              className="mt-8 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white"
            >
              Active Premium Plan
            </button>
          ) : (
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Upgrade to Premium
            </button>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}