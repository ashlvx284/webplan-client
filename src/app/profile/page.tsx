"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { useAuth } from "@/components/AuthProvider";

export default function ProfileSettingsPage() {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    setName(user.name || "");
    setBusinessName(user.businessName || "");
  }, [user, loading, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      let imageUrl = user.image || "";
      if (imageFile) {
        imageUrl = await uploadImageToImgBB(imageFile);
      }

      const res = await api.put("/api/users/profile", {
        name,
        image: imageUrl,
        businessName: user.role === "vendor" ? businessName : undefined,
      });

      toast.success(res.data?.message || "Profile updated!");
      await refreshUser();
      setImageFile(null);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to update profile");
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-stone-900">Profile Settings</h1>
      <p className="mt-1 text-sm text-stone-500">
        Update your personal information. Role and subscription status cannot be changed here.
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 space-y-5 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <img
            src={
              user.image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=be123c&color=fff`
            }
            alt={user.name}
            className="h-16 w-16 rounded-full object-cover"
          />
          <div>
            <p className="font-semibold text-stone-900">{user.email}</p>
            <p className="text-xs capitalize text-rose-600">
              {user.role} • {user.subscriptionPlan} plan
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
          />
        </div>

        {user.role === "vendor" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Business Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Update Profile Image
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
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          Save Changes
        </button>
      </form>
    </div>
  );
}