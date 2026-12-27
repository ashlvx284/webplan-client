"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import api from "@/lib/api";
import ServiceCard from "@/components/ServiceCard";
import { SERVICE_CATEGORIES, type Service } from "@/lib/types";

function BrowseServicesContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (category && category !== "All") params.set("category", category);
      if (location.trim()) params.set("location", location.trim());
      if (sort) params.set("sort", sort);

      const res = await api.get(`/api/services?${params.toString()}`);
      setServices(res.data?.services || []);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, location, sort]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
          Verified Wedding Vendors
        </p>
        <h1 className="mt-1 text-3xl font-bold text-stone-900">
          Browse Wedding Services
        </h1>
      </div>

      {/* Filters */}
      <div className="mb-8 grid gap-4 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 md:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by service name..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-rose-500"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-rose-500"
        >
          <option value="All">All Categories</option>
          {SERVICE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Filter by location..."
          className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-rose-500"
        />

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-rose-500"
        >
          <option value="">Sort by: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-rose-50" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-rose-200 bg-white p-14 text-center">
          <h3 className="text-lg font-semibold text-stone-900">No services found</h3>
          <p className="mt-1 text-sm text-stone-500">
            Try adjusting your search, category, or location filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-stone-500">Loading services...</div>}>
      <BrowseServicesContent />
    </Suspense>
  );
}