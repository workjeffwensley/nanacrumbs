"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  FileText,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import type { Order } from "@/lib/types";
import { PAYMENT_LABELS } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useToast } from "@/lib/toast";
import { data } from "@/lib/data";
import { SITE } from "@/lib/site";
import { currentSegment } from "@/lib/usePathSegment";
import { formatDate, peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";
import { PaymentBadge, StatusBadge } from "@/components/ui/StatusBadge";
import { OrderTimeline } from "@/components/store/OrderTimeline";
import { PaymentInstructions } from "@/components/store/PaymentInstructions";
import { ReceiptUploader } from "@/components/store/ReceiptUploader";

export default function OrderDetailPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { add, openCart } = useCart();
  const toast = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [busy, setBusy] = useState(true);
  const [notAllowed, setNotAllowed] = useState(false);
  const [reordering, setReordering] = useState(false);

  // Static export serves one shell for every order URL, so read the id from the
  // browser location rather than useParams().
  const [orderId, setOrderId] = useState<string>("");

  useEffect(() => {
    setOrderId(currentSegment(2));
  }, []);

  useEffect(() => {
    if (!orderId || loading) return;
    if (!user) {
      setBusy(false);
      return;
    }
    let active = true;
    data
      .getOrder(orderId)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setOrder(null);
          return;
        }
        if (found.userId !== user.uid && user.role !== "admin") {
          setNotAllowed(true);
          return;
        }
        setOrder(found);
      })
      .catch(() => { })
      .finally(() => active && setBusy(false));
    return () => {
      active = false;
    };
  }, [orderId, user, loading]);

  async function reorder() {
    if (!order) return;
    setReordering(true);
    try {
      const products = await data.listProducts();
      let added = 0;
      for (const item of order.items) {
        const product = products.find((p) => p.id === item.productId) ?? products.find((p) => p.slug === item.slug);
        if (product?.available) {
          add(product, item.qty);
          added++;
        }
      }
      if (added) {
        openCart();
        toast({
          title: "Added your favourites back to the bag",
          description: "Adjust quantities before checkout.",
        });
        router.push("/cart");
      } else {
        toast({
          title: "Those bakes aren't available right now",
          description: "Browse the counter for something new.",
          tone: "info",
        });
        router.push("/products");
      }
    } finally {
      setReordering(false);
    }
  }

  if (loading || busy) {
    return (
      <div className="wrap flex items-center gap-2 py-20 text-sm text-chocolate/50">
        <Loader2 className="size-4 animate-spin" /> Fetching your order…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-md card p-8 text-center">
          <h1 className="font-display text-3xl text-espresso">Sign in to track this order</h1>
          <p className="mt-2 text-sm text-chocolate/60">Order tracking is private to your account.</p>
          <Link href={`/login?next=/orders/${orderId}`} className="btn btn-primary mt-5 w-full">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (notAllowed) {
    return (
      <div className="wrap py-16 text-center">
        <h1 className="font-display text-3xl text-espresso">This order isn&apos;t yours to view</h1>
        <p className="mt-2 text-sm text-chocolate/55">
          If you think that&apos;s a mistake, give us a call.
        </p>
        <Link href="/orders" className="btn btn-outline mt-5">
          Back to my orders
        </Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="wrap py-16 text-center">
        <span className="text-5xl">🕵️</span>
        <h1 className="mt-3 font-display text-3xl text-espresso">Order not found</h1>
        <p className="mt-2 text-sm text-chocolate/55">
          It may have been removed, or the link is incorrect.
        </p>
        <Link href="/orders" className="btn btn-primary mt-5">
          My orders
        </Link>
      </div>
    );
  }

  const itemCount = order.items.reduce((s, i) => s + i.qty, 0);
  const awaitingPayment = order.paymentStatus === "unpaid" || order.paymentStatus === "rejected";
  const showPayment = awaitingPayment || order.paymentMethod === "cash_pickup";

  return (
    <div className="wrap py-8 md:py-12">
      <Link
        href={user.role === "admin" ? "/admin/orders" : "/orders"}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-chocolate/50 hover:text-chocolate"
      >
        <ArrowLeft className="size-3.5" /> {user.role === "admin" ? "All orders" : "Back to my orders"}
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-sm font-bold text-caramel">{order.code}</p>
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.paymentStatus} />
          </div>
          <h1 className="mt-2 font-display text-3xl leading-tight text-espresso sm:text-4xl">
            Your order from {formatDate(order.createdAt)}
          </h1>
          <p className="mt-1 text-sm text-chocolate/50">
            {itemCount} {itemCount === 1 ? "item" : "items"} · {peso(order.total)} · {PAYMENT_LABELS[order.paymentMethod]}
          </p>
        </div>
        <button onClick={reorder} disabled={reordering} className="btn btn-outline btn-sm">
          {reordering ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
          Order again
        </button>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* ------------------------------------------------------ pickup */}
          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-chocolate/8 bg-parchment/30 px-5 py-4">
              <h2 className="font-display text-xl text-espresso">Pickup</h2>
              <span className="chip border border-chocolate/12 bg-white/60 text-chocolate/60">
                {SITE.pickupNote.split(".")[0]}
              </span>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-chocolate/10 bg-white/60 p-3.5">
                <span className="grid size-10 place-items-center rounded-xl bg-crust/15 text-maple">
                  <CalendarDays className="size-4" />
                </span>
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Date</p>
                  <p className="text-sm font-bold text-espresso">{formatDate(order.pickupDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-chocolate/10 bg-white/60 p-3.5">
                <span className="grid size-10 place-items-center rounded-xl bg-crust/15 text-maple">
                  <Clock className="size-4" />
                </span>
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Time</p>
                  <p className="text-sm font-bold text-espresso">{order.pickupTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-chocolate/10 bg-white/60 p-3.5 sm:col-span-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-crust/15 text-maple">
                  <MapPin className="size-4" />
                </span>
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Where</p>
                  <p className="text-sm font-bold text-espresso">Nana&apos;s Crumbs · {SITE.address}</p>
                  <p className="mt-0.5 text-xs text-chocolate/45">{SITE.phone} · look for the wheat sign</p>
                </div>
              </div>
            </div>
          </section>

          {/* -------------------------------------------------- timeline */}
          <section className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl text-espresso">Order tracking</h2>
              <span className="text-[0.65rem] font-semibold text-chocolate/40">
                Updated {formatDate(order.updatedAt, true)}
              </span>
            </div>
            <div className="mt-5">
              <OrderTimeline order={order} />
            </div>
          </section>

          {/* ----------------------------------------------------- items */}
          <section className="card overflow-hidden">
            <div className="border-b border-chocolate/8 px-5 py-4">
              <h2 className="font-display text-xl text-espresso">What&apos;s in the box</h2>
            </div>
            <ul className="divide-y divide-chocolate/8">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3.5 px-5 py-3.5">
                  <ProductImage src={item.image} alt={item.name} className="size-14 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-sm font-bold text-espresso hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-chocolate/45">
                      {item.qty} × {peso(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular">{peso(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 border-t border-chocolate/8 bg-parchment/20 px-5 py-4 text-sm">
              <div className="flex justify-between text-chocolate/55">
                <span>Subtotal</span>
                <span>{peso(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-chocolate/55">
                <span>Pickup</span>
                <span className="text-emerald-700">Free</span>
              </div>
              {(order.discount ?? 0) > 0 && (
                <div className="flex justify-between font-semibold text-emerald-700">
                  <span>Discount {order.promoCode ? `(${order.promoCode})` : ""}</span>
                  <span>−{peso(order.discount ?? 0)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-chocolate/10 pt-2 font-bold text-espresso">
                <span>Total</span>
                <span className="font-display text-lg">{peso(order.total)}</span>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------------ note */}
          {order.notes && (
            <section className="card flex gap-3 p-5">
              <StickyNote className="mt-0.5 size-4 shrink-0 text-caramel" />
              <div>
                <p className="text-sm font-bold text-espresso">Your note to Nana</p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-chocolate/60">
                  {order.notes}
                </p>
              </div>
            </section>
          )}
        </div>

        {/* ------------------------------------------------------- aside */}
        <div className="space-y-5">
          {showPayment && (
            <section className="card p-5">
              <h2 className="font-display text-xl text-espresso">Payment</h2>
              {order.paymentStatus === "rejected" && (
                <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  We couldn&apos;t verify your last receipt. Please upload a clearer screenshot or get in touch.
                </p>
              )}
              <div className="mt-3">
                <PaymentInstructions method={order.paymentMethod} amount={order.total} code={order.code} compact />
              </div>
              {order.paymentMethod !== "cash_pickup" && (
                <div className="mt-4">
                  <ReceiptUploader order={order} onUploaded={setOrder} compact />
                </div>
              )}
              {order.paymentMethod !== "cash_pickup" &&
                order.paymentStatus !== "unpaid" &&
                order.receiptUrl?.startsWith("https://") && (
                  <a
                    href={order.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-caramel hover:underline"
                  >
                    <FileText className="size-3.5" /> View uploaded receipt
                  </a>
                )}
            </section>
          )}

          <section className="card p-5">
            <h2 className="font-display text-xl text-espresso">Need a hand?</h2>
            <p className="mt-1 text-sm leading-relaxed text-chocolate/55">
              Message us with your order code and we&apos;ll sort it out.
            </p>
            <div className="mt-3 grid gap-2">
              <a
                href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                className="btn btn-outline btn-sm w-full justify-start"
              >
                <Phone className="size-4" /> {SITE.phone}
              </a>
              <a
                href={`mailto:${SITE.email}?subject=Order ${order.code}`}
                className="btn btn-outline btn-sm w-full justify-start"
              >
                <MessageCircle className="size-4" /> Email the bakery
              </a>
            </div>
            <div className="mt-4 rounded-xl bg-parchment/50 p-3 text-[0.7rem] leading-relaxed text-chocolate/50">
              <p className="font-bold text-espresso">Order details</p>
              <p className="mt-1">Placed {formatDate(order.createdAt, true)}</p>
              <p>Customer: {order.customer.name}</p>
              <p className="truncate">
                {order.customer.phone} · {order.customer.email}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
