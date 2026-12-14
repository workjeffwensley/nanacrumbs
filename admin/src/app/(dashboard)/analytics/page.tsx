"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarRange,
  CircleDollarSign,
  Loader2,
  Package,
  Percent,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { Order } from "@/lib/types";
import { ORDER_STATUS_META, PAYMENT_LABELS } from "@/lib/types";
import { data } from "@/lib/data";
import { cn, peso } from "@/lib/utils";

const RANGES = [
  { id: 7, label: "7 days" },
  { id: 30, label: "30 days" },
  { id: 90, label: "90 days" },
  { id: 0, label: "All time" },
];

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);

  async function load() {
    setLoading(true);
    try {
      setOrders(await data.listOrders());
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const scoped = useMemo(() => {
    if (!range) return orders;
    const from = Date.now() - range * 864e5;
    return orders.filter((o) => o.createdAt >= from);
  }, [orders, range]);

  const previous = useMemo(() => {
    if (!range) return [] as Order[];
    const from = Date.now() - range * 2 * 864e5;
    const to = Date.now() - range * 864e5;
    return orders.filter((o) => o.createdAt >= from && o.createdAt < to);
  }, [orders, range]);

  const measured = useMemo(() => {
    const valid = scoped.filter((o) => o.status !== "cancelled");
    const revenue = valid.filter((o) => o.paymentStatus === "verified").reduce((s, o) => s + o.total, 0);
    const items = valid.reduce((s, o) => s + o.items.reduce((x, i) => x + i.qty, 0), 0);
    return {
      revenue,
      orders: valid.length,
      items,
      aov: valid.length ? revenue / Math.max(1, valid.filter((o) => o.paymentStatus === "verified").length) : 0,
      discount: valid.reduce((s, o) => s + (o.discount ?? 0), 0),
    };
  }, [scoped]);

  const prevMeasured = useMemo(() => {
    const valid = previous.filter((o) => o.status !== "cancelled");
    const revenue = valid.filter((o) => o.paymentStatus === "verified").reduce((s, o) => s + o.total, 0);
    return { revenue, orders: valid.length };
  }, [previous]);

  const delta = (current: number, prior: number) => {
    if (!range || !prior) return null;
    return Math.round(((current - prior) / prior) * 100);
  };

  const series = useMemo(() => {
    const days = range ? Math.min(range, 30) : 30;
    const out: { label: string; value: number; orders: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayOrders = scoped.filter(
        (o) => new Date(o.createdAt).toISOString().slice(0, 10) === key && o.status !== "cancelled",
      );
      out.push({
        label: d.toLocaleDateString("en-PH", { month: "short", day: "numeric" }),
        value: dayOrders.filter((o) => o.paymentStatus === "verified").reduce((s, o) => s + o.total, 0),
        orders: dayOrders.length,
      });
    }
    return out;
  }, [scoped, range]);

  const maxSeries = Math.max(1, ...series.map((s) => s.value));

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number; category?: string }>();
    for (const o of scoped) {
      if (o.status === "cancelled") continue;
      for (const i of o.items) {
        const cur = map.get(i.name) ?? { name: i.name, qty: 0, revenue: 0, category: i.slug };
        cur.qty += i.qty;
        cur.revenue += i.qty * i.price;
        map.set(i.name, cur);
      }
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [scoped]);

  const maxProductRevenue = Math.max(1, ...topProducts.map((p) => p.revenue));

  const statusMix = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of scoped) map.set(o.status, (map.get(o.status) ?? 0) + 1);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [scoped]);

  const paymentMix = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>();
    for (const o of scoped) {
      if (o.status === "cancelled") continue;
      const cur = map.get(o.paymentMethod) ?? { count: 0, revenue: 0 };
      cur.count += 1;
      if (o.paymentStatus === "verified") cur.revenue += o.total;
      map.set(o.paymentMethod, cur);
    }
    return [...map.entries()].sort((a, b) => b[1].revenue - a[1].revenue);
  }, [scoped]);

  const pickupDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of scoped) {
      if (o.status === "cancelled") continue;
      const day = new Date(o.pickupDate + "T00:00:00").toLocaleDateString("en-PH", { weekday: "long" });
      map.set(day, (map.get(day) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [scoped]);

  const totalStatus = Math.max(1, statusMix.reduce((s, [, n]) => s + n, 0));

  const kpis = [
    {
      label: "Verified revenue",
      value: peso(measured.revenue),
      icon: Wallet,
      hint: "Paid + verified orders",
      change: delta(measured.revenue, prevMeasured.revenue),
    },
    {
      label: "Orders",
      value: String(measured.orders),
      icon: ShoppingBag,
      hint: "Excluding cancellations",
      change: delta(measured.orders, prevMeasured.orders),
    },
    {
      label: "Average order",
      value: peso(Math.round(measured.aov)),
      icon: CircleDollarSign,
      hint: "Per verified order",
    },
    {
      label: "Items sold",
      value: String(measured.items),
      icon: Package,
      hint: `${peso(measured.discount)} in discounts`,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Sales analytics</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Revenue trends, best sellers and how customers pay.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-chocolate/12 bg-[#fffdf9] p-1">
            {RANGES.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[0.7rem] font-bold transition",
                  range === r.id ? "bg-espresso text-cream" : "text-chocolate/45 hover:text-chocolate",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{k.label}</p>
              <k.icon className="size-4 text-chocolate/25" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-espresso">{k.value}</p>
            <div className="mt-1 flex items-center gap-1.5">
              {k.change != null && k.change !== 0 && (
                <span
                  className={cn(
                    "flex items-center gap-0.5 text-[0.65rem] font-bold",
                    k.change > 0 ? "text-emerald-600" : "text-rose-600",
                  )}
                >
                  {k.change > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                  {Math.abs(k.change)}%
                </span>
              )}
              <span className="text-[0.62rem] text-chocolate/35">{k.hint}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 font-display text-lg text-espresso">
              <BarChart3 className="size-4 text-caramel" /> Revenue trend
            </p>
            <p className="text-[0.68rem] text-chocolate/45">Verified revenue per day.</p>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[0.65rem] font-bold text-emerald-700">
            <TrendingUp className="size-3" /> {peso(series.reduce((s, d) => s + d.value, 0))} in view
          </span>
        </div>

        {loading ? (
          <div className="mt-4 h-48 animate-pulse rounded-xl bg-parchment/50" />
        ) : (
          <div className="mt-4 flex h-48 items-end gap-1.5 overflow-x-auto pb-1">
            {series.map((d, i) => (
              <div key={i} className="group flex min-w-[1.1rem] flex-1 flex-col items-center justify-end gap-1" title={`${d.label}: ${peso(d.value)}`}>
                <span className="hidden text-[0.55rem] font-bold text-caramel group-hover:block">
                  {d.value ? peso(d.value, { compact: true }) : ""}
                </span>
                <div
                  className={cn(
                    "w-full rounded-t-md transition",
                    d.value ? "bg-gradient-to-t from-maple to-caramel" : "bg-parchment",
                  )}
                  style={{ height: `${Math.max(3, (d.value / maxSeries) * 100)}%` }}
                />
                {series.length <= 14 && (
                  <span className="text-[0.5rem] text-chocolate/30">{d.label.split(" ")[1]}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:p-5">
          <p className="flex items-center gap-1.5 font-display text-lg text-espresso">
            <Package className="size-4 text-caramel" /> Best sellers
          </p>
          <p className="text-[0.68rem] text-chocolate/45">Ranked by revenue in this period.</p>
          <ul className="mt-3 space-y-3">
            {topProducts.length === 0 && (
              <li className="py-6 text-center text-xs text-chocolate/40">No sales in this period.</li>
            )}
            {topProducts.map((p, i) => (
              <li key={p.name}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-xs font-bold text-espresso">
                    <span className="mr-1.5 text-chocolate/30">#{i + 1}</span>
                    {p.name}
                  </p>
                  <span className="shrink-0 text-xs font-bold text-espresso">{peso(p.revenue)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-parchment">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-caramel to-maple"
                      style={{ width: `${(p.revenue / maxProductRevenue) * 100}%` }}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-right text-[0.62rem] text-chocolate/40">{p.qty} sold</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:p-5">
            <p className="flex items-center gap-1.5 font-display text-lg text-espresso">
              <Percent className="size-4 text-caramel" /> Order status
            </p>
            <ul className="mt-3 space-y-2">
              {statusMix.map(([status, count]) => {
                const meta = ORDER_STATUS_META[status as keyof typeof ORDER_STATUS_META];
                return (
                  <li key={status} className="flex items-center gap-2">
                    <span className="w-28 shrink-0 text-[0.68rem] font-semibold text-chocolate/55">{meta?.label ?? status}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-parchment">
                      <div
                        className="h-full rounded-full bg-espresso/70"
                        style={{ width: `${Math.round((count / totalStatus) * 100)}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-[0.68rem] font-bold text-chocolate/50">{count}</span>
                  </li>
                );
              })}
              {statusMix.length === 0 && <li className="py-4 text-center text-xs text-chocolate/40">No orders yet.</li>}
            </ul>
          </div>

          <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:p-5">
            <p className="flex items-center gap-1.5 font-display text-lg text-espresso">
              <CalendarRange className="size-4 text-caramel" /> Payment &amp; pickup mix
            </p>
            <ul className="mt-3 space-y-1.5">
              {paymentMix.map(([method, data]) => (
                <li key={method} className="flex items-center justify-between rounded-lg bg-parchment/35 px-2.5 py-1.5 text-[0.68rem]">
                  <span className="font-semibold text-chocolate/60">
                    {PAYMENT_LABELS[method as keyof typeof PAYMENT_LABELS] ?? method}
                  </span>
                  <span className="font-bold text-espresso">{data.count} · {peso(data.revenue)}</span>
                </li>
              ))}
              {paymentMix.length === 0 && <li className="py-4 text-center text-xs text-chocolate/40">No payment data yet.</li>}
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-chocolate/8 pt-3">
              {pickupDays.map(([day, count]) => (
                <span key={day} className="chip border border-chocolate/10 bg-white text-chocolate/50">
                  {day.slice(0, 3)} · {count}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="rounded-2xl border border-dashed border-chocolate/15 bg-parchment/30 px-4 py-3 text-xs leading-relaxed text-chocolate/45">
        Revenue counts orders whose payment has been verified. The comparison arrows use the
        previous equal-length period. Data refreshes when you press refresh.
      </p>
    </div>
  );
}
