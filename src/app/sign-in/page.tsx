"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Heart } from "lucide-react";
import { signIn } from "@/lib/auth-client";
import api from "@/lib/api";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await signIn.email({ email, password });
      if (error) {
        toast.error(error.message || "Invalid email or password");
        return;
      }

      const res = await api.post("/api/users/jwt");
      if (res.data?.success) {
        localStorage.setItem("wedplan_token", res.data.token);
        const role = res.data.user?.role;
        toast.success("Signed in successfully!");
        if (redirect) {
          router.push(redirect);
        } else if (role === "admin") {
          router.push("/dashboard/admin");
        } else if (role === "vendor") {
          router.push("/dashboard/vendor");
        } else {
          router.push("/dashboard/customer");
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to sign in. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: window.location.origin + (redirect || "/dashboard"),
      });
    } catch {
      toast.error("Google sign in is not configured yet");
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-rose-50/40 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-rose-100 bg-white p-8 shadow-sm">
        <div className="text-center">
          <Heart className="mx-auto h-8 w-8 fill-rose-600 text-rose-600" />
          <h1 className="mt-3 text-2xl font-bold text-stone-900">Welcome Back</h1>
          <p className="mt-1 text-sm text-stone-500">
            Sign in to continue planning with WedPlan
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <div className="h-px flex-1 bg-stone-200" />
          OR
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <button
          onClick={handleGoogleSignIn}
          type="button"
          className="w-full rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-stone-600">
          Don&apos;t have an account?{" "}
          <Link href="/sign-up" className="font-semibold text-rose-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-stone-500">Loading...</div>}>
      <SignInForm />
    </Suspense>
  );
}