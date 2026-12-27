export type UserRole = "customer" | "vendor" | "admin";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  businessName?: string;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt?: string | null;
  isBlocked: boolean;
}

export interface VendorInfo {
  id: string;
  name: string;
  email: string;
  image?: string;
  businessName?: string;
  subscriptionPlan?: "free" | "premium";
}

export interface Service {
  _id: string;
  vendorId: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "Pending" | "Approved" | "Rejected";
  createdAt: string;
  vendor?: VendorInfo | null;
}

export interface Booking {
  _id: string;
  serviceId: string;
  vendorId: string;
  customerId: string;
  eventDate: string;
  eventLocation: string;
  message?: string;
  status: "Pending" | "Accepted" | "Rejected" | "Cancelled";
  createdAt: string;
  service?: Partial<Service> | null;
  vendor?: VendorInfo | null;
  customer?: VendorInfo | null;
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string | null;
  status: string;
  createdAt: string;
  vendor?: VendorInfo | null;
}

export const SERVICE_CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const;