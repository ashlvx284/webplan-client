"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import type { Booking, Service } from "@/lib/types";

interface VendorStats {
  totalServices: number;
  activeServices: number;
  pendingBookings: number;
  acceptedBookings: number;
  subscriptionPlan: string;
}

export default function VendorDashboardPage() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, svcRes, bkRes] = await Promise.all([
        api.get("/api/dashboard/vendor"),
        api.get("/api/services/vendor/mine"),
        api.get("/api/bookings/vendor"),
      ]);
      setStats(statsRes.data?.stats || null);
      setServices(svcRes.data?.services || []);
      setBookings(bkRes.data?.bookings || []);
    } catch {
      toast.error("Failed to load vendor dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteService = async (id: string) => {
    try {
      const res = await api.delete(`/api/services/${id}`);
      toast.success(res.data?.message || "Service deleted");
      loadData();
    } catch {
      toast.error("Failed to delete service");
    }
  };

  const handleBookingStatus = async (id: string, status: "Accepted" | "Rejected") => {
    try {
      const res = await api.patch(`/api/bookings/${id}/status`, { status });
      toast.success(res.data?.message || `Booking ${status}`);
      loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to update booking";
      toast.error(msg);
    }
  };

  return (
    <DashboardShell allowedRole="vendor" title="Vendor Dashboard">
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-rose-600" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total Services", value: stats?.totalServices ?? 0 },
              { label: "Active Services", value: stats?.activeServices ?? 0 },
              { label: "Pending Bookings", value: stats?.pendingBookings ?? 0 },
              { label: "Accepted Bookings", value: stats?.acceptedBookings ?? 0 },
              { label: "Plan", value: (stats?.subscriptionPlan || "free").toUpperCase() },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-rose-700">{card.value}</p>
              </div>
            ))}
          </div>

          {/* My Services */}
          <div id="services" className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">My Services</h2>
              <Link
                href="/dashboard/vendor/add-service"
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <Plus className="h-4 w-4" /> Add Service
              </Link>
            </div>

            {services.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">
                No services added yet. Click &quot;Add Service&quot; to publish your first offering.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="pb-3 pr-4">Service</th>
                      <th className="pb-3 pr-4">Category</th>
                      <th className="pb-3 pr-4">Price</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {services.map((s) => (
                      <tr key={s._id}>
                        <td className="py-3 pr-4 font-medium text-stone-900">{s.serviceName}</td>
                        <td className="py-3 pr-4 text-stone-600">{s.category}</td>
                        <td className="py-3 pr-4 text-stone-700">${s.price.toLocaleString()}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              s.status === "Approved"
                                ? "bg-emerald-100 text-emerald-700"
                                : s.status === "Rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => handleDeleteService(s._id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Booking Requests */}
          <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Booking Requests</h2>
            {bookings.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">
                No booking requests yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="pb-3 pr-4">Customer</th>
                      <th className="pb-3 pr-4">Service</th>
                      <th className="pb-3 pr-4">Event Date</th>
                      <th className="pb-3 pr-4">Location</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-stone-900">{b.customer?.name || "Customer"}</p>
                          <p className="text-xs text-stone-500">{b.customer?.email}</p>
                        </td>
                        <td className="py-3 pr-4 text-stone-700">{b.service?.serviceName}</td>
                        <td className="py-3 pr-4 text-stone-600">{b.eventDate}</td>
                        <td className="py-3 pr-4 text-stone-600">{b.eventLocation}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              b.status === "Accepted"
                                ? "bg-emerald-100 text-emerald-700"
                                : b.status === "Rejected" || b.status === "Cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3">
                          {b.status === "Pending" ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleBookingStatus(b._id, "Accepted")}
                                className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleBookingStatus(b._id, "Rejected")}
                                className="rounded-lg bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
                              >
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-stone-400">Processed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}