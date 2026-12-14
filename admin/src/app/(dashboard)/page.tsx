"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  CalendarClock,
  CircleAlert,
  Clock,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { CustomRequest, Order, Product } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { data } from "@/lib/data";
import { cn, formatDate, peso } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [o, r, p] = await Promise.all([
        data.listOrders(),
        data.listRequests(),
        data.listProducts(),
      ]);
      setOrders(o);
      setRequests(r);
      setProducts(p);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const verified = orders.filter((o) => o.paymentStatus === "verified");
    const revenue = verified.reduce((s, o) => s + o.total, 0);
    const pendingPayments = orders.filter((o) => o.paymentStatus === "submitted").length;
    const active = orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length;
    const newRequests = requests.filter((r) => r.status === "new").length;
    const today = new Date().toISOString().slice(0, 10);
    const todayPickups = orders.filter(
      (o) => o.pickupDate === today && !["completed", "cancelled"].includes(o.status),
    ).length;
    return { revenue, pendingPayments, active, newRequests, todayPickups, verifiedCount: verified.length };
  }, [orders, requests]);

  const chart = useMemo(() => {
    const days: { label: string; value: number; date: string }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const value = orders
        .filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === key && o.status !== "cancelled")
        .reduce((s, o) => s + o.total, 0);
      days.push({ label: d.toLocaleDateString("en-PH", { weekday: "short" }), value, date: key });
    }
    return days;
  }, [orders]);

  const maxChart = Math.max(1, ...chart.map((d) => d.value));

  const topSellers = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items) {
        const current = map.get(item.name) ?? { name: item.name, qty: 0, revenue: 0 };
        current.qty += item.qty;
        current.revenue += item.qty * item.price;
        map.set(item.name, current);
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 4);
  }, [orders]);

  const needsAttention = useMemo(() => {
    const items: { id: string; title: string; meta: string; href: string; tone: string }[] = [];
    for (const o of orders) {
      if (o.paymentStatus === "submitted") {
        items.push({
          id: o.id,
          title: `${o.code} · receipt to verify`,
          meta: `${o.customer.name} · ${peso(o.total)}`,
          href: "/orders",
          tone: "sky",
        });
      }
    }
    for (const r of requests.filter((x) => x.status === "new")) {
      items.push({
        id: r.id,
        title: `Custom request · ${r.item}`,
        meta: `${r.name} · needed ${formatDate(r.neededBy)}`,
        href: "/requests",
        tone: "amber",
      });
    }
    return items.slice(0, 5);
  }, [orders, requests]);

  const lowStock = products.filter((p) => p.stock <= 10).slice(0, 4);
  const recent = orders.slice(0, 6);

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-6">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-caramel">
            {new Date().toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-3xl text-espresso sm:text-4xl">
            {greeting}, {user?.name.split(" ")[0] ?? "Nana"}.
          </h1>
          <p className="mt-1 text-sm text-chocolate/50">
            Here&apos;s what&apos;s happening at the bakery today.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
          </button>
          <Link href="/products" className="btn btn-primary btn-sm">
            <Plus className="size-3.5" /> Add product
          </Link>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Verified revenue"
          value={peso(stats.revenue)}
          sub={`${stats.verifiedCount} paid orders`}
          icon={Banknote}
          accent="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          label="Active orders"
          value={String(stats.active)}
          sub={`${stats.todayPickups} pickups today`}
          icon={ShoppingBag}
          accent="bg-crust/20 text-maple"
        />
        <StatCard
          label="Receipts to verify"
          value={String(stats.pendingPayments)}
          sub={stats.pendingPayments ? "Needs your attention" : "All caught up"}
          icon={CircleAlert}
          accent={stats.pendingPayments ? "bg-sky-100 text-sky-700" : "bg-stone-100 text-stone-500"}
        />
        <StatCard
          label="New requests"
          value={String(stats.newRequests)}
          sub="Custom bakes awaiting quote"
          icon={Sparkles}
          accent="bg-amber-100 text-amber-700"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        {/* revenue chart */}
        <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-espresso">This week at the till</h2>
              <p className="text-xs text-chocolate/45">Order value placed per day, last 7 days</p>
            </div>
            <span className="chip border border-emerald-200 bg-emerald-50 text-emerald-700">
              <TrendingUp className="size-3" /> {peso(chart.reduce((s, d) => s + d.value, 0))}
            </span>
          </div>

          <div className="mt-6 flex h-52 items-end gap-2 sm:gap-4">
            {chart.map((d) => {
              const pct = Math.max(4, (d.value / maxChart) * 100);
              return (
                <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      className="relative w-full rounded-t-lg bg-[linear-gradient(180deg,#d19a5c,#a9682f)] transition-all duration-500 group-hover:bg-[linear-gradient(180deg,#c98b4b,#8a5327)]"
                      style={{ height: `${pct}%` }}
                    >
                      <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-espresso px-1.5 py-0.5 text-[0.6rem] font-bold text-cream opacity-0 transition group-hover:opacity-100">
                        {peso(d.value, { compact: true })}
                      </span>
                    </div>
                  </div>
                  <span className="text-[0.65rem] font-bold uppercase tracking-wider text-chocolate/40">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-chocolate/8 pt-3 text-[0.7rem] text-chocolate/45">
            <span className="flex items-center gap-1.5">
              <Clock className="size-3.5" /> Avg order{" "}
              {peso(
                Math.round(
                  orders.reduce((s, o) => s + o.total, 0) / Math.max(1, orders.length),
                ),
              )}
            </span>
            <Link href="/orders" className="font-bold text-caramel hover:underline">
              View all orders →
            </Link>
          </div>
        </section>

        {/* needs attention */}
        <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-espresso">Needs attention</h2>
            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[0.6rem] font-bold text-rose-700">
              {needsAttention.length}
            </span>
          </div>
          {loading ? (
            <div className="mt-4 space-y-2">
              {[1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-parchment" />)}
            </div>
          ) : needsAttention.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-chocolate/15 bg-parchment/30 p-6 text-center">
              <span className="text-3xl">🍞</span>
              <p className="mt-2 text-sm font-bold text-espresso">All caught up</p>
              <p className="text-xs text-chocolate/45">No receipts or requests waiting.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {needsAttention.map((item) => (
                <li key={item.id + item.title}>
                  <Link
                    href={item.href}
                    className="flex items-start gap-3 rounded-xl border border-chocolate/8 bg-white/60 p-3 transition hover:border-caramel/40 hover:bg-parchment/40"
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg",
                        item.tone === "sky" ? "bg-sky-100 text-sky-700" : "bg-amber-100 text-amber-700",
                      )}
                    >
                      {item.tone === "sky" ? <Package className="size-3.5" /> : <Sparkles className="size-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-espresso">{item.title}</p>
                      <p className="truncate text-[0.68rem] text-chocolate/45">{item.meta}</p>
                    </div>
                    <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-chocolate/25" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        {/* recent orders */}
        <section className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="flex items-center justify-between border-b border-chocolate/8 px-5 py-4">
            <div>
              <h2 className="font-display text-xl text-espresso">Recent orders</h2>
              <p className="text-xs text-chocolate/45">Newest first</p>
            </div>
            <Link href="/orders" className="text-xs font-bold text-caramel hover:underline">
              Manage orders
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2 p-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-parchment/60" />)}
            </div>
          ) : recent.length === 0 ? (
            <p className="p-8 text-center text-sm text-chocolate/45">No orders yet.</p>
          ) : (
            <div className="divide-y divide-chocolate/8">
              {recent.map((o) => (
                <div key={o.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-espresso">{o.code}</span>
                      <StatusBadge status={o.status} className="!px-2 !py-0.5 !text-[0.55rem]" />
                    </div>
                    <p className="mt-0.5 truncate text-[0.7rem] text-chocolate/45">
                      {o.customer.name} · {o.items.length} line{o.items.length > 1 ? "s" : ""} ·{" "}
                      {formatDate(o.pickupDate)}
                    </p>
                  </div>
                  <span className="text-sm font-bold tabular text-espresso">{peso(o.total)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-5">
          {/* top sellers */}
          <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
            <h2 className="font-display text-xl text-espresso">Top sellers</h2>
            <p className="text-xs text-chocolate/45">By quantity across all orders</p>
            <ul className="mt-4 space-y-3">
              {topSellers.length === 0 && <li className="text-sm text-chocolate/40">No sales data yet.</li>}
              {topSellers.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-lg bg-parchment text-[0.65rem] font-bold text-maple">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-espresso">{p.name}</p>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-parchment">
                      <div
                        className="h-full rounded-full bg-crust"
                        style={{ width: `${(p.qty / Math.max(1, topSellers[0]?.qty ?? 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-espresso">{p.qty}</p>
                    <p className="text-[0.6rem] text-chocolate/40">{peso(p.revenue, { compact: true })}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* low stock */}
          <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-espresso">Low stock</h2>
              <Link href="/products" className="text-xs font-bold text-caramel hover:underline">
                Manage
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="mt-3 text-xs text-chocolate/40">Everything looks well stocked.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {lowStock.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg bg-parchment/30 px-3 py-2">
                    <span className="truncate text-xs font-semibold text-espresso">{p.name}</span>
                    <span className={cn("chip border !px-2 !py-0.5 !text-[0.55rem]", p.stock <= 5 ? "border-rose-200 bg-rose-50 text-rose-700" : "border-amber-200 bg-amber-50 text-amber-700")}>
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pb-4">
        <Link href="/orders" className="btn btn-outline btn-sm bg-white/60">
          <CalendarClock className="size-3.5" /> Pickup schedule
        </Link>
        <Link href="/requests" className="btn btn-outline btn-sm bg-white/60">
          <Sparkles className="size-3.5" /> Quote a request
        </Link>
        <Link href="/products" className="btn btn-outline btn-sm bg-white/60">
          <ArrowRight className="size-3.5" /> Update the menu
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof ShoppingBag;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-chocolate/40">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg", accent)}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-semibold text-espresso sm:text-[1.7rem]">{value}</p>
      <p className="mt-0.5 text-[0.7rem] text-chocolate/40">{sub}</p>
    </div>
  );
}
