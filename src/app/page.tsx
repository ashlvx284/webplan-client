"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Camera,
  Building2,
  Flower2,
  UtensilsCrossed,
  Sparkles,
  Shirt,
  ShieldCheck,
  CalendarCheck,
  Star,
  ArrowRight,
} from "lucide-react";
import api from "@/lib/api";
import ServiceCard from "@/components/ServiceCard";
import type { Service } from "@/lib/types";

const categories = [
  { name: "Photography & Videography", icon: Camera },
  { name: "Wedding Venues", icon: Building2 },
  { name: "Decoration & Florist", icon: Flower2 },
  { name: "Catering Services", icon: UtensilsCrossed },
  { name: "Makeup & Styling", icon: Sparkles },
  { name: "Wedding Fashion", icon: Shirt },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Vendors",
    desc: "Every vendor service is reviewed and approved by our admin team before going live.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking Requests",
    desc: "Request bookings in seconds, track approval status, and manage plans from one place.",
  },
  {
    icon: Star,
    title: "Transparent Pricing",
    desc: "Compare packages, filter by location or budget, and choose the best fit with confidence.",
  },
];

export default function HomePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get("/api/services?limit=6");
        setServices(res.data?.services || []);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="bg-white">
      {/* Banner Section */}
      <section className="relative overflow-hidden bg-stone-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1800&q=80"
          alt="Wedding celebration"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-28 text-center sm:px-6 lg:px-8 lg:py-36">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="rounded-full border border-rose-300/40 bg-rose-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-rose-100"
          >
            Your Dream Wedding Starts Here
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Plan Your Perfect Day with Trusted Wedding Vendors
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 max-w-2xl text-base text-stone-200 sm:text-lg"
          >
            Discover approved photographers, venues, decorators, caterers, and bridal stylists—all in one seamless wedding planning platform.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8"
          >
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-8 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:bg-rose-700"
            >
              Explore Wedding Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Featured Wedding Services */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
              Handpicked for You
            </p>
            <h2 className="mt-1 text-3xl font-bold text-stone-900">
              Featured Wedding Services
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600 hover:text-rose-700"
          >
            View All Services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-rose-50" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-rose-200 bg-rose-50/40 p-12 text-center">
            <p className="text-stone-600">
              No approved services published yet. Vendors can add services from their dashboard!
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        )}
      </section>

      {/* Service Categories */}
      <section className="bg-rose-50/50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
              Explore by Category
            </p>
            <h2 className="mt-1 text-3xl font-bold text-stone-900">
              Wedding Service Categories
            </h2>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(({ name, icon: Icon }) => (
              <Link
                key={name}
                href={`/services?category=${encodeURIComponent(name)}`}
                className="flex items-center gap-4 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-stone-900">{name}</h3>
                  <p className="text-xs text-stone-500">Browse verified vendors</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose WedPlan */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-rose-600">
            Built for Stress-Free Planning
          </p>
          <h2 className="mt-1 text-3xl font-bold text-stone-900">
            Why Choose WedPlan?
          </h2>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-stone-100 bg-stone-50/60 p-8 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-sm">
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-stone-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How WedPlan Works */}
      <section className="bg-stone-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-rose-400">
              Simple 3-Step Process
            </p>
            <h2 className="mt-1 text-3xl font-bold">How WedPlan Works</h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { step: "01", title: "Browse Services", desc: "Explore approved wedding vendors by category, price, and location." },
              { step: "02", title: "Send Booking Request", desc: "Pick your event date, share details, and submit your request instantly." },
              { step: "03", title: "Celebrate Worry-Free", desc: "Track vendor approval right from your dashboard and finalize your big day." },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-stone-800 bg-stone-900/70 p-8">
                <span className="text-3xl font-bold text-rose-500">{item.step}</span>
                <h3 className="mt-4 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-stone-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}