"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import DashboardShell from "@/components/DashboardShell";
import { SERVICE_CATEGORIES } from "@/lib/types";

export default function AddServicePage() {
  const router = useRouter();
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState<string>(SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      toast.error("Please select a service image");
      return;
    }

    setSubmitting(true);
    try {
      const imageUrl = await uploadImageToImgBB(imageFile);
      const res = await api.post("/api/services", {
        serviceName,
        category,
        price: Number(price),
        location,
        description,
        images: [imageUrl],
      });
      toast.success(res.data?.message || "Service submitted for approval!");
      router.push("/dashboard/vendor");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to add service");
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell allowedRole="vendor" title="Add Wedding Service">
      <form
        onSubmit={handleSubmit}
        className="max-w-2xl space-y-5 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Service Name</label>
          <input
            type="text"
            required
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            placeholder="Royal Bridal Photography Package"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-rose-500"
            >
              {SERVICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-stone-700">Price (USD)</label>
            <input
              type="number"
              min="1"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1200"
              className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Location</label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Dhaka, Bangladesh"
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what's included in your wedding package..."
            className="w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-stone-700">
            Service Image (uploaded to ImgBB)
          </label>
          <input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs text-stone-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-rose-700"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Service
        </button>
      </form>
    </DashboardShell>
  );
}