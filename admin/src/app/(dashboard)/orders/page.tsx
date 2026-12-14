"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  FileImage,
  Loader2,
  Phone,
  RefreshCw,
  Search,
  Truck,
  X,
} from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { ORDER_STATUS_META, PAYMENT_LABELS } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, formatDate, peso } from "@/lib/utils";
import { StatusBadge, PaymentBadge } from "@/components/ui/StatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "review", label: "To verify" },
  { id: "active", label: "Active" },
  { id: "ready", label: "Ready" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
] as const;

const STATUSES: OrderStatus[] = [
  "pending_payment",
  "payment_review",
  "confirmed",
  "baking",
  "ready",
  "completed",
  "cancelled",
];

export default function AdminOrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState("");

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

  const counts = useMemo(() => {
    return {
      all: orders.length,
      review: orders.filter((o) => o.paymentStatus === "submitted").length,
      active: orders.filter((o) => !["completed", "cancelled"].includes(o.status)).length,
      ready: orders.filter((o) => o.status === "ready").length,
      completed: orders.filter((o) => o.status === "completed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    } as Record<string, number>;
  }, [orders]);

  const filtered = useMemo(() => {
    let list = orders;
    if (filter === "review") list = list.filter((o) => o.paymentStatus === "submitted");
    else if (filter === "active") list = list.filter((o) => !["completed", "cancelled"].includes(o.status));
    else if (filter === "ready") list = list.filter((o) => o.status === "ready");
    else if (filter === "completed") list = list.filter((o) => o.status === "completed");
    else if (filter === "cancelled") list = list.filter((o) => o.status === "cancelled");
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.code.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q) ||
          o.customer.phone.includes(q),
      );
    }
    return list;
  }, [orders, filter, search]);

  async function updateStatus(order: Order, status: OrderStatus) {
    if (status === "cancelled" && !window.confirm(`Cancel order ${order.code}? This can't be undone.`)) return;
    setBusyId(order.id);
    try {
      await data.updateOrderStatus(order.id, status, note.trim() || `Status set to ${ORDER_STATUS_META[status].label}`);
      setNote("");
      await load();
      toast({ title: `${order.code} → ${ORDER_STATUS_META[status].label}` });
    } catch (err: any) {
      toast({ title: "Update failed", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  async function verifyPayment(order: Order) {
    setBusyId(order.id);
    try {
      await data.setPaymentStatus(order.id, "verified");
      if (["pending_payment", "payment_review"].includes(order.status)) {
        await data.updateOrderStatus(order.id, "confirmed", "Payment verified by bakery");
      }
      await load();
      toast({ title: `Payment verified for ${order.code}`, description: "The order is confirmed and ready for the baking schedule." });
    } catch (err: any) {
      toast({ title: "Couldn't verify", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  async function rejectReceipt(order: Order) {
    setBusyId(order.id);
    try {
      await data.setPaymentStatus(order.id, "rejected");
      await data.updateOrderStatus(order.id, "pending_payment", "Receipt could not be verified. Customer asked to re-upload.");
      await load();
      toast({ title: "Receipt marked as invalid", tone: "info" });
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
          <h1 className="font-display text-3xl text-espresso">Orders</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Verify payments, update the baking schedule, and keep pickups on time.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-3 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order code, name, phone or email…"
            className="field !border-transparent !bg-parchment/40 pl-10"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-chocolate/35">
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="flex gap-1 overflow-x-auto rounded-full bg-parchment/40 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition",
                filter === f.id ? "bg-espresso text-cream shadow" : "text-chocolate/55 hover:bg-white/60",
              )}
            >
              {f.label}
              <span className="ml-1 opacity-60">{counts[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-chocolate/20 bg-parchment/30 py-16 text-center">
          <span className="text-4xl">🧾</span>
          <p className="mt-2 font-display text-xl text-espresso">No orders match</p>
          <p className="text-sm text-chocolate/45">Try clearing the search or filter.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="hidden grid-cols-[1.3fr_1.4fr_1fr_0.8fr_1.1fr_1.2fr] gap-3 border-b border-chocolate/8 bg-parchment/30 px-4 py-2.5 text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40 lg:grid">
            <span>Order</span>
            <span>Customer</span>
            <span>Pickup</span>
            <span>Total</span>
            <span>Payment</span>
            <span>Status</span>
          </div>

          {filtered.map((order) => {
            const open = expanded === order.id;
            const busy = busyId === order.id;
            return (
              <div key={order.id} className={cn("border-b border-chocolate/8 last:border-0", open && "bg-parchment/15")}>
                <button
                  onClick={() => {
                    setExpanded(open ? null : order.id);
                    setNote("");
                  }}
                  className="grid w-full grid-cols-2 items-center gap-3 px-4 py-3.5 text-left transition hover:bg-parchment/25 lg:grid-cols-[1.3fr_1.4fr_1fr_0.8fr_1.1fr_1.2fr]"
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={cn("size-4 shrink-0 text-chocolate/30 transition-transform", open && "rotate-180")} />
                    <div>
                      <p className="font-mono text-xs font-bold text-espresso">{order.code}</p>
                      <p className="text-[0.62rem] text-chocolate/40">{formatDate(order.createdAt)}</p>
                    </div>
                  </div>
                  <div className="hidden min-w-0 lg:block">
                    <p className="truncate text-xs font-bold text-espresso">{order.customer.name}</p>
                    <p className="truncate text-[0.65rem] text-chocolate/40">{order.customer.phone}</p>
                  </div>
                  <div className="text-right lg:text-left">
                    <p className="text-xs font-semibold text-espresso">{formatDate(order.pickupDate)}</p>
                    <p className="text-[0.62rem] text-chocolate/40">{order.pickupTime}</p>
                  </div>
                  <span className="text-xs font-bold text-espresso">{peso(order.total)}</span>
                  <div className="col-span-2 flex flex-wrap items-center gap-1.5 lg:col-span-1">
                    <PaymentBadge status={order.paymentStatus} className="!px-2 !py-0.5 !text-[0.52rem]" />
                    <span className="text-[0.6rem] text-chocolate/35">{PAYMENT_LABELS[order.paymentMethod]}</span>
                  </div>
                  <div className="col-span-2 flex items-center gap-2 lg:col-span-1">
                    <StatusBadge status={order.status} className="!px-2 !py-0.5 !text-[0.52rem]" />
                    {busy && <Loader2 className="size-3.5 animate-spin text-caramel" />}
                  </div>
                </button>

                {open && (
                  <div className="animate-[fade-in_0.2s_ease] border-t border-chocolate/8 px-4 pb-5 pt-4">
                    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr_1fr]">
                      {/* items */}
                      <div>
                        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">
                          Items · {order.items.reduce((s, i) => s + i.qty, 0)}
                        </p>
                        <ul className="mt-2 space-y-2">
                          {order.items.map((i) => (
                            <li key={i.productId} className="flex items-center gap-2.5">
                              <ProductImage src={i.image} alt={i.name} className="size-9 rounded-lg" />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-espresso">{i.name}</p>
                                <p className="text-[0.65rem] text-chocolate/40">{i.qty} × {peso(i.price)}</p>
                              </div>
                              <span className="text-xs font-bold tabular">{peso(i.qty * i.price)}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex justify-between border-t border-chocolate/8 pt-2 text-xs">
                          <span className="font-bold text-espresso">Total</span>
                          <span className="font-bold text-espresso">{peso(order.total)}</span>
                        </div>
                        {order.notes && (
                          <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[0.68rem] leading-relaxed text-amber-900">
                            <strong>Note:</strong> {order.notes}
                          </p>
                        )}
                      </div>

                      {/* customer + receipt */}
                      <div>
                        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Customer</p>
                        <div className="mt-2 rounded-xl border border-chocolate/10 bg-white/60 p-3">
                          <p className="text-xs font-bold text-espresso">{order.customer.name}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-[0.68rem] text-chocolate/50">
                            <Phone className="size-3" /> {order.customer.phone}
                          </p>
                          <p className="truncate text-[0.68rem] text-chocolate/50">{order.customer.email}</p>
                          <div className="mt-2 flex items-center gap-1.5 text-[0.65rem] text-chocolate/45">
                            <Truck className="size-3" /> {order.pickupTime} · {formatDate(order.pickupDate)}
                          </div>
                          <Link href={`/orders/${order.id}`} className="mt-2 inline-block text-[0.65rem] font-bold text-caramel hover:underline">
                            Open customer view →
                          </Link>
                        </div>

                        <p className="mt-3 text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">
                          Payment · {PAYMENT_LABELS[order.paymentMethod]}
                        </p>
                        <div className="mt-2 rounded-xl border border-chocolate/10 bg-white/60 p-3">
                          <PaymentBadge status={order.paymentStatus} className="!px-2 !py-0.5 !text-[0.55rem]" />
                          {order.reference && (
                            <p className="mt-1.5 font-mono text-[0.65rem] text-chocolate/50">Ref: {order.reference}</p>
                          )}
                          {order.receiptUrl?.startsWith("data:image") && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={order.receiptUrl} alt="Receipt" className="mt-2 max-h-36 rounded-lg border object-contain" />
                          )}
                          {order.receiptUrl && !order.receiptUrl.startsWith("data:image") && (
                            <a href={order.receiptUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[0.68rem] font-bold text-caramel hover:underline">
                              <FileImage className="size-3.5" /> View receipt
                            </a>
                          )}
                          {!order.receiptUrl && order.receiptName && (
                            <p className="mt-2 inline-flex items-center gap-1.5 rounded bg-parchment px-2 py-1 text-[0.65rem] text-chocolate/50">
                              <FileImage className="size-3" /> {order.receiptName}
                            </p>
                          )}
                          {order.paymentStatus !== "verified" && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              <button
                                onClick={() => verifyPayment(order)}
                                disabled={busy}
                                className="btn btn-sm !bg-emerald-600 !px-2.5 !py-1 !text-[0.65rem] !text-white hover:!bg-emerald-700"
                              >
                                <Check className="size-3" /> Verify payment
                              </button>
                              {order.paymentStatus === "submitted" && (
                                <button
                                  onClick={() => rejectReceipt(order)}
                                  disabled={busy}
                                  className="btn btn-sm !border !border-rose-200 !bg-rose-50 !px-2.5 !py-1 !text-[0.65rem] !text-rose-700"
                                >
                                  <X className="size-3" /> Reject
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* actions */}
                      <div>
                        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Update order</p>
                        <div className="mt-2 space-y-2">
                          <select
                            value={order.status}
                            onChange={(e) => updateStatus(order, e.target.value as OrderStatus)}
                            disabled={busy}
                            className="field !bg-white/70 !py-2 !text-xs"
                            aria-label="Order status"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {ORDER_STATUS_META[s].label}
                              </option>
                            ))}
                          </select>
                          <input
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Optional note for the timeline…"
                            className="field !bg-white/70 !py-2 !text-xs"
                          />
                          <p className="flex items-center gap-1.5 text-[0.65rem] text-chocolate/40">
                            <CalendarDays className="size-3" /> Pickup {formatDate(order.pickupDate)} · {order.pickupTime}
                          </p>
                          <p className="flex items-center gap-1.5 text-[0.65rem] text-chocolate/40">
                            <Clock className="size-3" /> Updated {formatDate(order.updatedAt, true)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
