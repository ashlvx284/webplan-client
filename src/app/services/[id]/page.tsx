"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, Tag, Star, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import type { Service } from "@/lib/types";

function ServiceDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace(`/sign-in?redirect=/services/${id}`);
      return;
    }

    const fetchService = async () => {
      try {
        const res = await api.get(`/api/services/${id}`);
        setService(res.data?.service || null);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          "Service not found";
        setErrorMsg(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id, user, authLoading, router]);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;
    setBookingLoading(true);
    try {
      const res = await api.post("/api/bookings", {
        serviceId: service._id,
        eventDate,
        eventLocation,
        message,
      });
      toast.success(res.data?.message || "Booking request submitted!");
      setEventDate("");
      setEventLocation("");
      setMessage("");
      router.push("/dashboard/customer");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to submit booking request";
      toast.error(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
      </div>
    );
  }

  if (errorMsg || !service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-stone-900">Unable to Load Service</h2>
        <p className="mt-2 text-stone-600">{errorMsg || "Service not found."}</p>
        <Link
          href="/services"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-rose-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Services
        </Link>
      </div>
    );
  }

  const coverImage =
    service.images?.[0] ||
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80";

  const canBook =
    user?.role === "customer" &&
    service.status === "Approved" &&
    service.vendorId !== user.id;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-rose-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Browse Services
      </Link>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* Service Info */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-rose-100 bg-rose-50">
            <img
              src={coverImage}
              alt={service.serviceName}
              className="h-80 w-full object-cover sm:h-96"
            />
          </div>

          {service.images && service.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {service.images.slice(1).map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${service.serviceName} ${i + 2}`}
                  className="h-24 w-full rounded-xl object-cover"
                />
              ))}
            </div>
          )}

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                {service.category}
              </span>
              {service.vendor?.subscriptionPlan === "premium" && (
                <span className="flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                  <Star className="h-3 w-3 fill-white" /> Premium Vendor
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold text-stone-900">
              {service.serviceName}
            </h1>

            <div className="mt-3 flex flex-wrap gap-5 text-sm text-stone-600">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-rose-500" /> {service.location}
              </span>
              <span className="flex items-center gap-1.5 font-semibold text-stone-900">
                <Tag className="h-4 w-4 text-rose-500" /> ${service.price.toLocaleString()}
              </span>
            </div>

            <div className="mt-6 rounded-2xl border border-stone-100 bg-stone-50/70 p-6">
              <h2 className="text-lg font-semibold text-stone-900">About This Service</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                {service.description}
              </p>
            </div>

            {service.vendor && (
              <div className="mt-6 flex items-center gap-4 rounded-2xl border border-rose-100 bg-white p-5">
                <img
                  src={
                    service.vendor.image ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      service.vendor.businessName || service.vendor.name
                    )}&background=be123c&color=fff`
                  }
                  alt={service.vendor.name}
                  className="h-14 w-14 rounded-full object-cover"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-rose-600">
                    Vendor
                  </p>
                  <p className="text-base font-semibold text-stone-900">
                    {service.vendor.businessName || service.vendor.name}
                  </p>
                  <p className="text-xs text-stone-500">{service.vendor.email}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Booking Card */}
        <div>
          <div className="sticky top-24 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-stone-900">Request a Booking</h2>
            <p className="mt-1 text-sm text-stone-500">
              Send your event details to the vendor for approval.
            </p>

            {canBook ? (
              <form onSubmit={handleBooking} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-stone-700">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-stone-700">
                    Event Location
                  </label>
                  <input
                    type="text"
                    required
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="Gulshan, Dhaka"
                    className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-stone-700">
                    Additional Message
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share guest count or special requests..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-rose-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {bookingLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Booking Request
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
                {user?.role === "vendor"
                  ? "Vendors cannot submit customer booking requests."
                  : user?.role === "admin"
                  ? "Admins cannot submit customer booking requests."
                  : "This service is currently not available for booking."}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServiceDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
        </div>
      }
    >
      <ServiceDetailsContent />
    </Suspense>
  );
}