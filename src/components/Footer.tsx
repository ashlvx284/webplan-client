import Link from "next/link";
import { Heart, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-rose-100 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-white">
            <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
            <span>WedPlan</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Your trusted wedding planning platform connecting couples with verified venues, photographers, decorators, and more.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="hover:text-rose-400">Home</Link></li>
            <li><Link href="/services" className="hover:text-rose-400">Browse Services</Link></li>
            <li><Link href="/sign-in" className="hover:text-rose-400">Sign In</Link></li>
            <li><Link href="/sign-up" className="hover:text-rose-400">Become a Vendor</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Contact Us
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-stone-400">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-rose-400" />
              support@wedplan.com
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-rose-400" />
              +880 1700-000000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-rose-400" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
            Follow Us
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-rose-400">Facebook</a></li>
            <li><a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-rose-400">Instagram</a></li>
            <li><a href="https://pinterest.com" target="_blank" rel="noreferrer" className="hover:text-rose-400">Pinterest</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-800 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} WedPlan. All rights reserved.
      </div>
    </footer>
  );
}