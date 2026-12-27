"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Heart } from "lucide-react";
import { signIn, signUp } from "@/lib/auth-client";
import { uploadImageToImgBB } from "@/lib/imgbb";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [businessName, setBusinessName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Password validation: min 6 chars, 1 uppercase, 1 lowercase
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      toast.error("Password must include at least one uppercase and one lowercase letter");
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        imageUrl = await uploadImageToImgBB(imageFile);
      }

      const { error } = await signUp.email({
        email,
        password,
        name,
        image: imageUrl || undefined,
        // @ts-expect-error Better Auth additionalFields
        role,
        businessName: role === "vendor" ? businessName : undefined,
      });

      if (error) {
        toast.error(error.message || "Failed to create account");
        return;
      }

      toast.success("Account created successfully!");
      router.push(role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to sign up";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: window.location.origin + "/dashboard",
      });
    } catch {
      toast.error("Google sign in is not configured yet");
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-rose-50/40 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-rose-100 bg-white p-8 shadow-sm">
        <div className="text-center">
          <Heart className="mx-auto h-8 w-8 fill-rose-600 text-rose-600" />
          <h1 className="mt-3 text-2xl font-bold text-stone-900">Create Account</h1>
          <p className="mt-1 text-sm text-stone-500">
            Join WedPlan as a Customer or Wedding Vendor
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ashiqur Rahman"
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />
          </div>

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
              placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Account Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`rounded-xl border py-2.5 text-sm font-medium transition ${
                  role === "customer"
                    ? "border-rose-600 bg-rose-50 text-rose-700"
                    : "border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("vendor")}
                className={`rounded-xl border py-2.5 text-sm font-medium transition ${
                  role === "vendor"
                    ? "border-rose-600 bg-rose-50 text-rose-700"
                    : "border-stone-200 text-stone-600 hover:bg-stone-50"
                }`}
              >
                Vendor
              </button>
            </div>
          </div>

          {role === "vendor" && (
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">Business Name</label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Royal Wedding Studio"
                className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">
              Profile Image (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-rose-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
          <div className="h-px flex-1 bg-stone-200" />
          OR
          <div className="h-px flex-1 bg-stone-200" />
        </div>

        <button
          onClick={handleGoogleSignUp}
          type="button"
          className="w-full rounded-xl border border-stone-200 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-rose-600 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}