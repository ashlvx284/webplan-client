"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import api from "@/lib/api";
import DashboardShell from "@/components/DashboardShell";
import type { AppUser, Service, Transaction } from "@/lib/types";

interface AdminStats {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalServices: number;
  pendingServices: number;
  totalTransactions: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [statsRes, usersRes, svcRes, txRes] = await Promise.all([
        api.get("/api/admin/overview"),
        api.get("/api/admin/users"),
        api.get("/api/admin/services"),
        api.get("/api/admin/transactions"),
      ]);
      setStats(statsRes.data?.stats || null);
      setUsers(usersRes.data?.users || []);
      setServices(svcRes.data?.services || []);
      setTransactions(txRes.data?.transactions || []);
    } catch {
      toast.error("Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBlockToggle = async (userId: string, currentBlocked: boolean) => {
    try {
      const res = await api.patch(`/api/admin/users/${userId}/block`, {
        isBlocked: !currentBlocked,
      });
      toast.success(res.data?.message || "User updated");
      loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to update user";
      toast.error(msg);
    }
  };

  const handleServiceStatus = async (
    id: string,
    status: "Approved" | "Rejected"
  ) => {
    try {
      const res = await api.patch(`/api/admin/services/${id}/status, { status }`);
      toast.success(res.data?.message || `Service ${status}`);
      loadData();
    } catch {
      toast.error("Failed to update service status");
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      const res = await api.delete(`/api/admin/services/${id}`);
      toast.success(res.data?.message || "Service deleted");
      loadData();
    } catch {
      toast.error("Failed to delete service");
    }
  };

  return (
    <DashboardShell allowedRole="admin" title="Admin Dashboard">
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-rose-600" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Total Users", value: stats?.totalUsers ?? 0 },
              { label: "Vendors", value: stats?.totalVendors ?? 0 },
              { label: "Customers", value: stats?.totalCustomers ?? 0 },
              { label: "Total Services", value: stats?.totalServices ?? 0 },
              { label: "Pending Services", value: stats?.pendingServices ?? 0 },
              { label: "Transactions", value: stats?.totalTransactions ?? 0 },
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

          {/* Manage Services */}
          <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Manage Services</h2>
            {services.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">No services found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="pb-3 pr-4">Service</th>
                      <th className="pb-3 pr-4">Category</th>
                      <th className="pb-3 pr-4">Price</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {services.map((s) => (
                      <tr key={s._id}>
                        <td className="py-3 pr-4 font-medium text-stone-900">{s.serviceName}</td>
                        <td className="py-3 pr-4 text-stone-600">{s.category}</td>
                        <td className="py-3 pr-4">${s.price.toLocaleString()}</td>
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
                          <div className="flex flex-wrap gap-2">
                            {s.status !== "Approved" && (
                              <button
                                onClick={() => handleServiceStatus(s._id, "Approved")}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                            )}
                            {s.status !== "Rejected" && (
                              <button
                                onClick={() => handleServiceStatus(s._id, "Rejected")}
                                className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-600"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteService(s._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Manage Users */}
          <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Manage Users</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                  <tr>
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Role</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-medium text-stone-900">{u.name}</td>
                      <td className="py-3 pr-4 text-stone-600">{u.email}</td>
                      <td className="py-3 pr-4 capitalize text-stone-700">{u.role}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            u.isBlocked
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="py-3">
                        {u.role === "admin" ? (
                          <span className="text-xs text-stone-400">—</span>
                        ) : (
                          <button
                            onClick={() => handleBlockToggle(u.id, u.isBlocked)}
                            className={`rounded-lg px-3 py-1 text-xs font-medium text-white ${
                              u.isBlocked
                                ? "bg-emerald-600 hover:bg-emerald-700"
                                : "bg-red-600 hover:bg-red-700"
                            }`}
                          >
                            {u.isBlocked ? "Unblock" : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transactions (Read-only) */}
          <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-stone-900">Platform Transactions</h2>
            {transactions.length === 0 ? (
              <p className="py-6 text-center text-sm text-stone-500">No transactions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                    <tr>
                      <th className="pb-3 pr-4">Vendor</th>
                      <th className="pb-3 pr-4">Plan</th>
                      <th className="pb-3 pr-4">Amount</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {transactions.map((t) => (
                      <tr key={t._id}>
                        <td className="py-3 pr-4 font-medium text-stone-900">
                          {t.vendor?.businessName || t.vendor?.name || t.vendorId}
                        </td>
                        <td className="py-3 pr-4 capitalize">{t.plan}</td>
                        <td className="py-3 pr-4">
                          ${t.amount} {t.currency?.toUpperCase()}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                            {t.status}
                          </span>
                        </td>
                        <td className="py-3 text-stone-500">
                          {new Date(t.createdAt).toLocaleDateString()}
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