"use client";

import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <XCircle className="mx-auto h-14 w-14 text-red-500" />
      <h1 className="mt-4 text-3xl font-bold text-stone-900">Payment Cancelled</h1>
      <p className="mt-2 text-sm text-stone-600">
        Your subscription upgrade was cancelled. You can try again anytime from your Vendor Dashboard.
      </p>
      <Link
        href="/dashboard/vendor/subscription"
        className="mt-8 inline-block rounded-full bg-rose-600 px-8 py-3 text-sm font-semibold text-white hover:bg-rose-700"
      >
        Back to Subscription Plans
      </Link>
    </div>
  );
}