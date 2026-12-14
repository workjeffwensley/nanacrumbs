"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import type { Order } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { SITE } from "@/lib/site";
import { cn, formatDate, peso, toDateInputValue } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function AdminPickupsPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(() => toDateInputValue(new Date()));
  const [maxPerSlot, setMaxPerSlot] = useState(6);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [o, settings] = await Promise.all([data.listOrders(), data.getSettings()]);
      setOrders(o);
      setMaxPerSlot(settings.maxPerSlot || 6);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const next7 = useMemo(() => {
    const days: { value: string; label: string; weekday: string }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push({
        value: toDateInputValue(d),
        label: d.toLocaleDateString("en-PH", { month: "short", day: "numeric" }),
        weekday: d.toLocaleDateString("en-PH", { weekday: "short" }),
      });
    }
    return days;
  }, []);

  const dayOrders = useMemo(
    () =>
      orders
        .filter((o) => o.pickupDate === selected && !["cancelled"].includes(o.status))
        .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime)),
    [orders, selected],
  );

  const slotRows = useMemo(
    () =>
      SITE.pickupSlots.map((slot) => {
        const slotOrders = dayOrders.filter((o) => o.pickupTime === slot);
        const items = slotOrders.reduce((s, o) => s + o.items.reduce((x, i) => x + i.qty, 0), 0);
        return { slot, orders: slotOrders, items };
      }),
    [dayOrders],
  );

  const dayStats = useMemo(() => {
    const active = dayOrders.filter((o) => o.status !== "cancelled");
    return {
      orders: active.length,
      items: active.reduce((s, o) => s + o.items.reduce((x, i) => x + i.qty, 0), 0),
      revenue: active.reduce((s, o) => s + o.total, 0),
      unpaid: active.filter((o) => o.paymentStatus === "unpaid").length,
      ready: active.filter((o) => o.status === "ready").length,
    };
  }, [dayOrders]);

  const upcoming = useMemo(() => {
    const today = toDateInputValue(new Date());
    return orders
      .filter((o) => o.pickupDate >= today && !["completed", "cancelled"].includes(o.status))
      .sort((a, b) => a.pickupDate.localeCompare(b.pickupDate) || a.pickupTime.localeCompare(b.pickupTime))
      .slice(0, 6);
  }, [orders]);

  async function finish(order: Order) {
    setBusyId(order.id);
    try {
      await data.updateOrderStatus(order.id, "completed", "Marked picked up from pickup schedule");
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: "completed" } : o)),
      );
      toast({ title: `${order.code} marked picked up` });
    } catch (err: any) {
      toast({ title: "Couldn't update", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Pickup schedule</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Plan the counter by day and time slot. Capacity is {maxPerSlot} orders per slot.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {next7.map((d) => {
          const count = orders.filter(
            (o) => o.pickupDate === d.value && !["cancelled"].includes(o.status),
          ).length;
          const active = selected === d.value;
          return (
            <button
              key={d.value}
              onClick={() => setSelected(d.value)}
              className={cn(
                "flex min-w-[5.4rem] flex-col items-center rounded-2xl border px-3 py-2.5 transition",
                active
                  ? "border-espresso bg-espresso text-cream shadow"
                  : "border-chocolate/10 bg-[#fffdf9] text-chocolate/60 hover:border-chocolate/25",
              )}
            >
              <span className="text-[0.6rem] font-bold uppercase tracking-wider opacity-60">{d.weekday}</span>
              <span className="font-display text-lg font-semibold">{d.label}</span>
              <span className={cn("mt-0.5 text-[0.6rem] font-bold", count ? "text-caramel" : "opacity-40")}>
                {count} order{count === 1 ? "" : "s"}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Orders", value: String(dayStats.orders), icon: CalendarDays },
          { label: "Items to pack", value: String(dayStats.items), icon: MapPin },
          { label: "Day value", value: peso(dayStats.revenue), icon: Wallet },
          { label: "Awaiting payment", value: String(dayStats.unpaid), icon: Clock },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{s.label}</p>
              <s.icon className="size-4 text-chocolate/25" />
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-espresso">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="flex items-center justify-between border-b border-chocolate/8 bg-parchment/30 px-4 py-3">
            <div>
              <p className="font-display text-lg text-espresso">{formatDate(selected)}</p>
              <p className="text-[0.68rem] text-chocolate/45">
                {slotRows.filter((r) => r.orders.length > 0).length} active slots · {dayStats.ready} ready for pickup
              </p>
            </div>
            <span className="chip border border-chocolate/10 bg-white text-chocolate/50">
              <Users className="size-3" /> {dayStats.orders} pickups
            </span>
          </div>

          {loading ? (
            <div className="space-y-2 p-4">
              {[1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-parchment/50" />)}
            </div>
          ) : (
            <div className="divide-y divide-chocolate/8">
              {slotRows.map((row) => {
                const pct = Math.min(100, Math.round((row.orders.length / Math.max(1, maxPerSlot)) * 100));
                const full = row.orders.length >= maxPerSlot;
                return (
                  <div key={row.slot} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-espresso">{row.slot}</span>
                        <span
                          className={cn(
                            "chip border",
                            full
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : row.orders.length
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-chocolate/10 bg-parchment/40 text-chocolate/40",
                          )}
                        >
                          {row.orders.length}/{maxPerSlot} · {row.items} items
                        </span>
                      </div>
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-parchment">
                        <div
                          className={cn("h-full rounded-full", full ? "bg-rose-400" : "bg-caramel")}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    {row.orders.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {row.orders.map((o) => (
                          <li key={o.id} className="flex items-center justify-between gap-2 rounded-xl bg-parchment/35 px-3 py-2">
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-espresso">
                                {o.code} · {o.customer.name}
                              </p>
                              <p className="truncate text-[0.65rem] text-chocolate/45">
                                {o.items.reduce((s, i) => s + i.qty, 0)} items · {peso(o.total)} · {o.customer.phone}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <StatusBadge status={o.status} />
                              {o.status !== "completed" && (
                                <button
                                  onClick={() => finish(o)}
                                  disabled={busyId === o.id}
                                  className="grid size-7 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
                                  aria-label={`Mark ${o.code} picked up`}
                                >
                                  {busyId === o.id ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="size-3.5" />
                                  )}
                                </button>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
          <p className="flex items-center gap-2 font-display text-lg text-espresso">
            <ChevronDown className="size-4 text-caramel" /> Coming up next
          </p>
          <p className="text-[0.68rem] text-chocolate/45">The next pickups across all dates.</p>
          <ul className="mt-3 space-y-2">
            {upcoming.length === 0 && (
              <li className="rounded-xl border border-dashed border-chocolate/15 bg-parchment/30 px-3 py-6 text-center text-xs text-chocolate/40">
                No upcoming pickups scheduled.
              </li>
            )}
            {upcoming.map((o) => (
              <li key={o.id} className="rounded-xl border border-chocolate/8 bg-parchment/30 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-espresso">{o.code}</p>
                  <span className="text-[0.62rem] font-semibold text-caramel">
                    {formatDate(o.pickupDate)} · {o.pickupTime}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[0.65rem] text-chocolate/50">
                  {o.customer.name} · {o.items.reduce((s, i) => s + i.qty, 0)} items · {peso(o.total)}
                </p>
                <div className="mt-1.5">
                  <StatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl border border-dashed border-chocolate/15 bg-parchment/30 px-3 py-2.5 text-[0.65rem] leading-relaxed text-chocolate/45">
            Pickup window: {SITE.pickupNote}
          </p>
        </div>
      </div>
    </div>
  );
}
