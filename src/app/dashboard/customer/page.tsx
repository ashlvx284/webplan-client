"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import type { Booking } from "@/lib/types";

interface CustomerStats {
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  rejectedBookings: number;
}

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        api.get("/api/dashboard/customer"),
        api.get("/api/bookings/customer"),
      ]);
      setStats(statsRes.data?.stats || null);
      setBookings(bookingsRes.data?.bookings || []);
    } catch {
      toast.error("Failed to load customer dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (bookingId: string) => {
    try {
      const res = await api.patch(`/api/bookings/${bookingId}/cancel`);
      toast.success(res.data?.message || "Booking cancelled");
      loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to cancel booking";
      toast.error(msg);
    }
  };

  return (
    <DashboardShell allowedRole="customer" title="Customer Dashboard">
      {loading ? (
        <div className="flex py-16 justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-rose-600" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Requests", value: stats?.totalBookings ?? 0 },
              { label: "Pending", value: stats?.pendingBookings ?? 0 },
              { label: "Accepted", value: stats?.acceptedBookings ?? 0 },
              { label: "Rejected", value: stats?.rejectedBookings ?? 0 },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-rose-700">{card.value}</p>
              </div>
            ))}
          </div>

          {/* My Bookings */}
          <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-stone-900">My Bookings</h2>
            {bookings.length === 0 ? (
              <p className="py-8 text-center text-sm text-stone-500">
                You haven&apos;t submitted any booking requests yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="pb-3 pr-4">Service</th>
                      <th className="pb-3 pr-4">Vendor</th>
                      <th className="pb-3 pr-4">Event Date</th>
                      <th className="pb-3 pr-4">Location</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td className="py-3 pr-4 font-medium text-stone-900">
                          {b.service?.serviceName || "Service"}
                        </td>
                        <td className="py-3 pr-4 text-stone-600">
                          {b.vendor?.businessName || b.vendor?.name || "-"}
                        </td>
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
                            <button
                              onClick={() => handleCancel(b._id)}
                              className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </button>
                          ) : (
                            <span className="text-xs text-stone-400">—</span>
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