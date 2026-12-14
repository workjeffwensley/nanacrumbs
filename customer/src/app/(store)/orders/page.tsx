"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Clock, PackageOpen, RefreshCw } from "lucide-react";
import type { Order } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { data } from "@/lib/data";
import { cn, formatDate, peso } from "@/lib/utils";
import { StatusBadge, PaymentBadge } from "@/components/ui/StatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";
import { EmptyState } from "@/components/ui/EmptyState";

type Tab = "active" | "completed" | "all";

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState(true);
  const [tab, setTab] = useState<Tab>("active");

  useEffect(() => {
    if (!user) {
      setBusy(false);
      return;
    }
    let active = true;
    setBusy(true);
    data
      .listOrders(user.uid)
      .then((list) => active && setOrders(list))
      .catch(() => {})
      .finally(() => active && setBusy(false));
    return () => {
      active = false;
    };
  }, [user]);

  const filtered = useMemo(() => {
    if (tab === "all") return orders;
    if (tab === "active")
      return orders.filter((o) => !["completed", "cancelled"].includes(o.status));
    return orders.filter((o) => ["completed", "cancelled"].includes(o.status));
  }, [orders, tab]);

  if (loading) {
    return <div className="wrap py-20 text-sm text-chocolate/50">Loading your orders…</div>;
  }

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-md card p-8 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-3xl">📦</span>
          <h1 className="mt-5 font-display text-3xl text-espresso">Track your orders</h1>
          <p className="mt-2 text-sm text-chocolate/60">
            Sign in to see pickup status, payment verification and past orders.
          </p>
          <div className="mt-6 grid gap-2">
            <Link href="/login?next=/orders" className="btn btn-primary w-full">Sign in</Link>
            <Link href="/register?next=/orders" className="btn btn-outline w-full">Create an account</Link>
          </div>
        </div>
      </div>
    );
  }

  const counts = {
    active: orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length,
    completed: orders.filter((o) => ["completed", "cancelled"].includes(o.status)).length,
    all: orders.length,
  };

  return (
    <div className="wrap py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">From oven to counter</p>
          <h1 className="mt-1.5 font-display text-4xl text-espresso">Your orders</h1>
          <p className="mt-1 text-sm text-chocolate/50">Every bake you&apos;ve reserved, in one place.</p>
        </div>
        <button
          onClick={() => {
            if (!user) return;
            setBusy(true);
            data.listOrders(user.uid).then(setOrders).finally(() => setBusy(false));
          }}
          className="btn btn-outline btn-sm"
        >
          <RefreshCw className={cn("size-3.5", busy && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="mt-7 flex gap-1.5 rounded-full border border-chocolate/10 bg-white/60 p-1 sm:w-fit">
        {(["active", "completed", "all"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold capitalize transition",
              tab === t ? "bg-espresso text-cream shadow" : "text-chocolate/55 hover:bg-chocolate/5",
            )}
          >
            {t} <span className="ml-1 opacity-60">{counts[t]}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {busy ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-white/60" />
          ))
        ) : filtered.length === 0 ? (
          <EmptyState
            emoji="🥖"
            title={tab === "active" ? "No active orders right now" : "Nothing here yet"}
            description="When you order a bake it will show up here with live pickup tracking."
            action={
              <Link href="/products" className="btn btn-primary">
                Browse the bakery <ArrowRight className="size-4" />
              </Link>
            }
            className="mt-2"
          />
        ) : (
          filtered.map((order) => (
            <article key={order.id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="flex -space-x-3">
                  {order.items.slice(0, 3).map((i) => (
                    <ProductImage
                      key={i.productId}
                      src={i.image}
                      alt={i.name}
                      className="size-14 rounded-xl border-2 border-cream shadow-sm"
                    />
                  ))}
                  {order.items.length > 3 && (
                    <span className="grid size-14 place-items-center rounded-xl border-2 border-cream bg-parchment text-xs font-bold text-maple shadow-sm">
                      +{order.items.length - 3}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold text-espresso">{order.code}</span>
                    <StatusBadge status={order.status} />
                    <PaymentBadge status={order.paymentStatus} className="hidden sm:inline-flex" />
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-chocolate/70">
                    {order.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] font-medium text-chocolate/45">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3" /> {formatDate(order.pickupDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" /> {order.pickupTime}
                    </span>
                    <span>Placed {formatDate(order.createdAt)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-1.5">
                  <span className="font-display text-xl font-semibold text-espresso">{peso(order.total)}</span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-caramel underline-offset-4 hover:underline"
                  >
                    Track order <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {orders.length === 0 && !busy && (
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-chocolate/40">
          <PackageOpen className="size-4" /> Your order history is saved to your account.
        </div>
      )}
    </div>
  );
}
