"use client";

import { useRouter } from "next/navigation";
import { MapPin, Star, Tag } from "lucide-react";
import { toast } from "sonner";
import type { Service } from "@/lib/types";
import { useAuth } from "./AuthProvider";

export default function ServiceCard({ service }: { service: Service }) {
  const { user } = useAuth();
  const router = useRouter();

  const coverImage =
    service.images?.[0] ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80";

  const handleViewDetails = () => {
    if (!user) {
      toast.info("Please sign in to view service details and book");
      router.push(`/sign-in?redirect=/services/${service._id}`);
      return;
    }
    router.push(`/services/${service._id}`);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative h-52 w-full overflow-hidden bg-rose-50">
        <img
          src={coverImage}
          alt={service.serviceName}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-rose-700 shadow-sm">
          {service.category}
        </span>
        {service.vendor?.subscriptionPlan === "premium" && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            <Star className="h-3 w-3 fill-white" /> Premium
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-semibold text-stone-900">
          {service.serviceName}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-sm text-stone-500">
          <MapPin className="h-4 w-4 text-rose-500" />
          <span className="line-clamp-1">{service.location}</span>
        </div>

        <div className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-stone-700">
          <Tag className="h-4 w-4 text-rose-500" />
          <span>${service.price.toLocaleString()}</span>
        </div>

        {service.vendor && (
          <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-3">
            <img
              src={
                service.vendor.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  service.vendor.businessName || service.vendor.name
                )}&background=be123c&color=fff`
              }
              alt={service.vendor.name}
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="truncate text-xs font-medium text-stone-600">
              {service.vendor.businessName || service.vendor.name}
            </span>
          </div>
        )}

        <button
          onClick={handleViewDetails}
          className="mt-4 w-full rounded-xl bg-rose-600 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700"
        >
          View Details
        </button>
      </div>
    </div>
  );
}