"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<"checking" | "confirmed" | "pending">("checking");

  useEffect(() => {
    if (!sessionId) {
      setStatus("pending");
      return;
    }

    const checkStatus = async () => {
      try {
        const res = await api.get(`/api/payments/session-status/${sessionId}`);
        if (res.data?.confirmed) {
          setStatus("confirmed");
          await refreshUser();
        } else {
          setStatus("pending");
        }
      } catch {
        setStatus("pending");
      }
    };
    checkStatus();
  }, [sessionId, refreshUser]);

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      {status === "checking" ? (
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-rose-600" />
      ) : (
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      )}
      <h1 className="mt-4 text-3xl font-bold text-stone-900">
        {status === "confirmed" ? "Payment Confirmed!" : "Payment Received"}
      </h1>
      <p className="mt-2 text-sm text-stone-600">
        {status === "confirmed"
          ? "Your WedPlan Premium Vendor Plan is now active. Enjoy unlimited wedding services!"
          : "Your payment is being verified securely by our Stripe webhook. Refresh in a moment to see your Premium badge."}
      </p>
      <Link
        href="/dashboard/vendor"
        className="mt-8 inline-block rounded-full bg-rose-600 px-8 py-3 text-sm font-semibold text-white hover:bg-rose-700"
      >
        Go to Vendor Dashboard
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-stone-500">Checking payment...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}