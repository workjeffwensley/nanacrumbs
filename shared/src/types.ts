export type Category =
  | "sourdough"
  | "sweet-breads"
  | "cakes"
  | "pastries"
  | "cookies";

export const CATEGORIES: { id: Category; label: string; blurb: string; emoji: string }[] = [
  { id: "sourdough", label: "Sourdough & Rustic", blurb: "Slow-fermented loaves with a crackling crust", emoji: "🍞" },
  { id: "sweet-breads", label: "Sweet Breads", blurb: "Soft, buttery loaves for slow mornings", emoji: "🍯" },
  { id: "cakes", label: "Cakes", blurb: "Celebration-worthy, made to order", emoji: "🎂" },
  { id: "pastries", label: "Pastries", blurb: "Laminated, flaky, freshly baked", emoji: "🥐" },
  { id: "cookies", label: "Cookies & Bars", blurb: "Chewy centres, crisp edges", emoji: "🍪" },
];

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  tags: string[];
  available: boolean;
  featured: boolean;
  unit: string;
  stock: number;
  leadTimeDays: number;
  createdAt: number;
}

export interface CategoryDoc {
  id: string;
  label: string;
  blurb: string;
  emoji: string;
  image?: string | null;
  order: number;
}

export interface Promo {
  id: string;
  code: string;
  description: string;
  type: "percent" | "amount";
  value: number;
  minSpend: number;
  active: boolean;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usedCount: number;
}

export interface StoreSettings {
  bakeryName: string;
  phone: string;
  email: string;
  address: string;
  maxPerSlot: number;
  acceptingOrders: boolean;
  cakeLeadTimeDays: number;
  announcement: string;
  updatedAt: number;
}


export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
}

export type PaymentMethod = "gcash" | "bank_transfer" | "cash_pickup";

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  gcash: "GCash",
  bank_transfer: "Bank transfer",
  cash_pickup: "Cash on pickup",
};

export type PaymentStatus = "unpaid" | "submitted" | "verified" | "rejected";

export type OrderStatus =
  | "pending_payment"
  | "payment_review"
  | "confirmed"
  | "baking"
  | "ready"
  | "completed"
  | "cancelled";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; tone: string; step: number }
> = {
  pending_payment: {
    label: "Awaiting payment",
    description: "Send your payment and upload the receipt so we can start baking.",
    tone: "bg-amber-100 text-amber-800 border-amber-200",
    step: 0,
  },
  payment_review: {
    label: "Payment in review",
    description: "We're checking your receipt. This usually takes under an hour.",
    tone: "bg-sky-100 text-sky-800 border-sky-200",
    step: 1,
  },
  confirmed: {
    label: "Order confirmed",
    description: "Your order is locked in and scheduled for the baking day.",
    tone: "bg-emerald-100 text-emerald-800 border-emerald-200",
    step: 2,
  },
  baking: {
    label: "In the oven",
    description: "Nana is mixing, proofing and baking your order right now.",
    tone: "bg-orange-100 text-orange-800 border-orange-200",
    step: 3,
  },
  ready: {
    label: "Ready for pickup",
    description: "Your order is boxed and waiting at the counter.",
    tone: "bg-green-100 text-green-800 border-green-200",
    step: 4,
  },
  completed: {
    label: "Completed",
    description: "Picked up — thank you for supporting our little bakery!",
    tone: "bg-stone-100 text-stone-700 border-stone-200",
    step: 5,
  },
  cancelled: {
    label: "Cancelled",
    description: "This order was cancelled.",
    tone: "bg-rose-100 text-rose-700 border-rose-200",
    step: -1,
  },
};

export const ORDER_FLOW: OrderStatus[] = [
  "pending_payment",
  "payment_review",
  "confirmed",
  "baking",
  "ready",
  "completed",
];

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface TimelineEntry {
  status: OrderStatus;
  at: number;
  note?: string;
  by?: string;
}

export interface Order {
  id: string;
  code: string;
  userId: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  promoCode?: string | null;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  reference?: string | null;
  receiptUrl?: string | null;
  receiptName?: string | null;
  pickupDate: string;
  pickupTime: string;
  notes?: string;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  timeline: TimelineEntry[];
}

export type RequestStatus = "new" | "quoted" | "accepted" | "declined" | "fulfilled";

export const REQUEST_STATUS_META: Record<RequestStatus, { label: string; tone: string }> = {
  new: { label: "New request", tone: "bg-amber-100 text-amber-800 border-amber-200" },
  quoted: { label: "Quote sent", tone: "bg-sky-100 text-sky-800 border-sky-200" },
  accepted: { label: "Accepted", tone: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  declined: { label: "Declined", tone: "bg-rose-100 text-rose-700 border-rose-200" },
  fulfilled: { label: "Fulfilled", tone: "bg-stone-100 text-stone-700 border-stone-200" },
};

export interface CustomRequest {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  item: string;
  occasion: string;
  servings: string;
  neededBy: string;
  budget: string;
  details: string;
  status: RequestStatus;
  quote?: number | null;
  reply?: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  role: "customer" | "admin";
  createdAt: number;
}

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

export interface OrderInput {
  customer: OrderCustomer;
  items: CartItem[];
  paymentMethod: PaymentMethod;
  pickupDate: string;
  pickupTime: string;
  notes?: string;
  promoCode?: string;
  discount?: number;
}
