"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Crown,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  UserPlus,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { Order, UserProfile } from "@/lib/types";
import { data } from "@/lib/data";
import { cn, formatDate, initials, peso } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

type Row = UserProfile & {
  orderCount: number;
  spend: number;
  lastOrder?: number;
  orders: Order[];
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"recent" | "spend" | "orders">("recent");
  const [selected, setSelected] = useState<Row | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [c, o] = await Promise.all([data.listCustomers(), data.listOrders()]);
      setCustomers(c);
      setOrders(o);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const rows = useMemo<Row[]>(() => {
    return customers
      .filter((c) => c.role !== "admin")
      .map((c) => {
        const own = orders.filter((o) => o.userId === c.uid || o.customer.email === c.email);
        const paid = own.filter((o) => o.paymentStatus === "verified");
        return {
          ...c,
          orders: own,
          orderCount: own.length,
          spend: paid.reduce((s, o) => s + o.total, 0),
          lastOrder: own.reduce((max, o) => Math.max(max, o.createdAt), 0) || undefined,
        };
      });
  }, [customers, orders]);

  const filtered = useMemo(() => {
    let list = rows;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.includes(q),
      );
    }
    if (sort === "spend") list = [...list].sort((a, b) => b.spend - a.spend);
    else if (sort === "orders") list = [...list].sort((a, b) => b.orderCount - a.orderCount);
    else list = [...list].sort((a, b) => (b.lastOrder ?? 0) - (a.lastOrder ?? 0));
    return list;
  }, [rows, search, sort]);

  const stats = useMemo(() => {
    const totalSpend = rows.reduce((s, c) => s + c.spend, 0);
    const returning = rows.filter((c) => c.orderCount > 1).length;
    const now = Date.now();
    const newThisMonth = rows.filter((c) => c.createdAt > now - 30 * 864e5).length;
    return { total: rows.length, totalSpend, returning, newThisMonth };
  }, [rows]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Customers</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Everyone who has ordered or registered, with lifetime value at a glance.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Customers", value: String(stats.total), icon: Users, tone: "bg-crust/15 text-maple" },
          { label: "Lifetime value", value: peso(stats.totalSpend), icon: Wallet, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Returning", value: String(stats.returning), icon: Crown, tone: "bg-amber-100 text-amber-700" },
          { label: "New (30 days)", value: String(stats.newThisMonth), icon: UserPlus, tone: "bg-sky-100 text-sky-700" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{s.label}</p>
              <span className={cn("grid size-7 place-items-center rounded-lg", s.tone)}>
                <s.icon className="size-3.5" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-espresso">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-3 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or phone…"
            className="field !border-transparent !bg-parchment/40 pl-10"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="field !w-auto !border-chocolate/10 !bg-white/70 !py-2 !text-xs"
        >
          <option value="recent">Most recent</option>
          <option value="spend">Top spenders</option>
          <option value="orders">Most orders</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-chocolate/20 bg-parchment/30 py-16 text-center">
          <span className="text-4xl">🧑‍🍳</span>
          <p className="mt-2 font-display text-xl text-espresso">No customers found</p>
          <p className="text-sm text-chocolate/45">Try a different search.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="hidden grid-cols-[2fr_1.4fr_0.8fr_1fr_0.9fr] gap-3 border-b border-chocolate/8 bg-parchment/30 px-4 py-2.5 text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40 lg:grid">
            <span>Customer</span>
            <span>Contact</span>
            <span>Orders</span>
            <span>Lifetime spend</span>
            <span className="text-right">Last order</span>
          </div>
          {filtered.map((c) => (
            <button
              key={c.uid}
              onClick={() => setSelected(c)}
              className="grid w-full gap-2 border-b border-chocolate/8 px-4 py-3 text-left transition last:border-0 hover:bg-parchment/25 lg:grid-cols-[2fr_1.4fr_0.8fr_1fr_0.9fr] lg:items-center"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-espresso text-xs font-bold text-cream">
                  {initials(c.name) || "NC"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-espresso">{c.name}</p>
                  <p className="text-[0.65rem] text-chocolate/40">Joined {formatDate(c.createdAt)}</p>
                </div>
              </div>
              <div className="min-w-0 text-[0.7rem] text-chocolate/55">
                <p className="truncate">{c.email}</p>
                <p className="text-chocolate/40">{c.phone || "No phone"}</p>
              </div>
              <p className="text-sm font-bold text-chocolate/70">{c.orderCount}</p>
              <p className="text-sm font-bold text-espresso">{peso(c.spend)}</p>
              <div className="flex items-center justify-between gap-2 lg:justify-end">
                <span className="text-[0.68rem] text-chocolate/45">
                  {c.lastOrder ? formatDate(c.lastOrder) : "—"}
                </span>
                {c.orderCount > 1 && (
                  <span className="chip border border-amber-200 bg-amber-50 text-amber-700">
                    <Crown className="size-2.5" /> Repeat
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-espresso/45 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#fffdf9] shadow-2xl sm:rounded-3xl">
            <div className="flex items-start justify-between border-b border-chocolate/8 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-espresso text-sm font-bold text-cream">
                  {initials(selected.name) || "NC"}
                </span>
                <div>
                  <h2 className="font-display text-xl text-espresso">{selected.name}</h2>
                  <p className="text-[0.68rem] text-chocolate/45">Customer since {formatDate(selected.createdAt)}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="grid size-8 place-items-center rounded-full hover:bg-chocolate/5">
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-parchment/40 p-3">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Lifetime spend</p>
                  <p className="mt-0.5 font-display text-xl font-semibold text-espresso">{peso(selected.spend)}</p>
                </div>
                <div className="rounded-xl bg-parchment/40 p-3">
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Orders placed</p>
                  <p className="mt-0.5 font-display text-xl font-semibold text-espresso">{selected.orderCount}</p>
                </div>
              </div>

              <div className="space-y-1.5 rounded-xl border border-chocolate/10 p-3 text-xs">
                <p className="flex items-center gap-2 text-chocolate/65">
                  <Mail className="size-3.5 text-chocolate/35" /> {selected.email}
                </p>
                <p className="flex items-center gap-2 text-chocolate/65">
                  <Phone className="size-3.5 text-chocolate/35" /> {selected.phone || "No phone on file"}
                </p>
                {selected.address && (
                  <p className="flex items-center gap-2 text-chocolate/65">
                    <BadgeCheck className="size-3.5 text-chocolate/35" /> {selected.address}
                  </p>
                )}
              </div>

              <div>
                <p className="flex items-center gap-2 text-xs font-bold text-espresso">
                  <ShoppingBag className="size-3.5 text-caramel" /> Order history
                </p>
                <ul className="mt-2 space-y-1.5">
                  {selected.orders.length === 0 && (
                    <li className="rounded-xl border border-dashed border-chocolate/15 px-3 py-5 text-center text-xs text-chocolate/40">
                      No orders yet.
                    </li>
                  )}
                  {[...selected.orders]
                    .sort((a, b) => b.createdAt - a.createdAt)
                    .map((o) => (
                      <li key={o.id} className="flex items-center justify-between gap-2 rounded-xl bg-parchment/30 px-3 py-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-espresso">{o.code}</p>
                          <p className="text-[0.62rem] text-chocolate/45">
                            {formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} items
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs font-bold text-espresso">{peso(o.total)}</span>
                          <StatusBadge status={o.status} />
                        </div>
                      </li>
                    ))}
                </ul>
              </div>

              <a
                href={`mailto:${selected.email}`}
                className="btn btn-primary w-full"
              >
                <Mail className="size-4" /> Email {selected.name.split(" ")[0]}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
