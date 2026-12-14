"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  Download,
  FileBarChart,
  FileSpreadsheet,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import type { CustomRequest, Order, Product, UserProfile } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, peso, toDateInputValue } from "@/lib/utils";

function csvEscape(value: unknown) {
  const s = value == null ? "" : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function download(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map(csvEscape).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminReportsPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return toDateInputValue(d);
  });
  const [to, setTo] = useState(() => toDateInputValue(new Date()));
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [o, c, p, r] = await Promise.all([
        data.listOrders(),
        data.listCustomers(),
        data.listProducts(),
        data.listRequests(),
      ]);
      setOrders(o);
      setCustomers(c);
      setProducts(p);
      setRequests(r);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const scopedOrders = useMemo(() => {
    const fromTs = new Date(from + "T00:00:00").getTime();
    const toTs = new Date(to + "T23:59:59").getTime();
    return orders.filter((o) => o.createdAt >= fromTs && o.createdAt <= toTs);
  }, [orders, from, to]);

  const scopedRequests = useMemo(() => {
    const fromTs = new Date(from + "T00:00:00").getTime();
    const toTs = new Date(to + "T23:59:59").getTime();
    return requests.filter((r) => r.createdAt >= fromTs && r.createdAt <= toTs);
  }, [requests, from, to]);

  const summary = useMemo(() => {
    const valid = scopedOrders.filter((o) => o.status !== "cancelled");
    const verified = valid.filter((o) => o.paymentStatus === "verified");
    return {
      orders: valid.length,
      revenue: verified.reduce((s, o) => s + o.total, 0),
      discounts: valid.reduce((s, o) => s + (o.discount ?? 0), 0),
      items: valid.reduce((s, o) => s + o.items.reduce((x, i) => x + i.qty, 0), 0),
      newCustomers: customers.filter((c) => {
        const fromTs = new Date(from + "T00:00:00").getTime();
        return c.createdAt >= fromTs && c.createdAt <= new Date(to + "T23:59:59").getTime();
      }).length,
    };
  }, [scopedOrders, customers, from, to]);

  async function exportOrders() {
    setBusy("orders");
    try {
      const rows: (string | number)[][] = [
        ["Order code", "Date", "Customer", "Email", "Phone", "Status", "Payment status", "Payment method", "Subtotal", "Discount", "Promo", "Total", "Pickup date", "Pickup time", "Items"],
      ];
      for (const o of scopedOrders) {
        rows.push([
          o.code,
          new Date(o.createdAt).toISOString(),
          o.customer.name,
          o.customer.email,
          o.customer.phone,
          o.status,
          o.paymentStatus,
          o.paymentMethod,
          o.subtotal,
          o.discount ?? 0,
          o.promoCode ?? "",
          o.total,
          o.pickupDate,
          o.pickupTime,
          o.items.map((i) => `${i.qty}× ${i.name}`).join("; "),
        ]);
      }
      download(`nanascrumbs-orders-${from}_to_${to}.csv`, rows);
      toast({ title: "Orders report downloaded", description: `${scopedOrders.length} rows` });
    } finally {
      setBusy(null);
    }
  }

  async function exportCustomers() {
    setBusy("customers");
    try {
      const rows: (string | number)[][] = [
        ["Name", "Email", "Phone", "Role", "Joined", "Orders", "Lifetime spend"],
      ];
      for (const c of customers) {
        const own = orders.filter((o) => o.userId === c.uid || o.customer.email === c.email);
        const spend = own.filter((o) => o.paymentStatus === "verified").reduce((s, o) => s + o.total, 0);
        rows.push([c.name, c.email, c.phone, c.role, new Date(c.createdAt).toISOString(), own.length, spend]);
      }
      download(`nanascrumbs-customers-${toDateInputValue(new Date())}.csv`, rows);
      toast({ title: "Customer list downloaded", description: `${customers.length} rows` });
    } finally {
      setBusy(null);
    }
  }

  async function exportInventory() {
    setBusy("inventory");
    try {
      const rows: (string | number)[][] = [
        ["Product", "Category", "Unit", "Price", "Stock on hand", "Stock value", "Available", "Featured", "Lead time (days)"],
      ];
      for (const p of products) {
        rows.push([
          p.name,
          p.category,
          p.unit,
          p.price,
          p.stock,
          p.stock * p.price,
          p.available ? "yes" : "no",
          p.featured ? "yes" : "no",
          p.leadTimeDays,
        ]);
      }
      download(`nanascrumbs-inventory-${toDateInputValue(new Date())}.csv`, rows);
      toast({ title: "Inventory report downloaded", description: `${products.length} products` });
    } finally {
      setBusy(null);
    }
  }

  async function exportRequests() {
    setBusy("requests");
    try {
      const rows: (string | number)[][] = [
        ["Date", "Customer", "Email", "Phone", "Item", "Occasion", "Servings", "Needed by", "Budget", "Status", "Quote", "Reply"],
      ];
      for (const r of scopedRequests) {
        rows.push([
          new Date(r.createdAt).toISOString(),
          r.name,
          r.email,
          r.phone,
          r.item,
          r.occasion,
          r.servings,
          r.neededBy,
          r.budget,
          r.status,
          r.quote ?? "",
          r.reply ?? "",
        ]);
      }
      download(`nanascrumbs-custom-requests-${from}_to_${to}.csv`, rows);
      toast({ title: "Custom requests downloaded", description: `${scopedRequests.length} rows` });
    } finally {
      setBusy(null);
    }
  }

  const reports = [
    {
      id: "orders",
      title: "Orders & sales",
      text: "Every order in the selected range with totals, discounts, payment and pickup details.",
      icon: ShoppingBag,
      count: `${scopedOrders.length} orders`,
      action: exportOrders,
      tone: "bg-crust/15 text-maple",
    },
    {
      id: "customers",
      title: "Customer list",
      text: "Contact details, signup date, order count and lifetime spend for every account.",
      icon: Users,
      count: `${customers.length} customers`,
      action: exportCustomers,
      tone: "bg-sky-100 text-sky-700",
    },
    {
      id: "inventory",
      title: "Inventory snapshot",
      text: "Current stock, stock value and availability for the whole menu.",
      icon: Boxes,
      count: `${products.length} products`,
      action: exportInventory,
      tone: "bg-emerald-100 text-emerald-700",
    },
    {
      id: "requests",
      title: "Custom requests",
      text: "Bespoke enquiries with status, quotes and the range they were received in.",
      icon: Sparkles,
      count: `${scopedRequests.length} requests`,
      action: exportRequests,
      tone: "bg-amber-100 text-amber-700",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Reports</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Download clean CSV files for bookkeeping, baking plans and tax season.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="field-label" htmlFor="rep-from">From</label>
          <input id="rep-from" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="field" />
        </div>
        <div className="flex-1">
          <label className="field-label" htmlFor="rep-to">To</label>
          <input id="rep-to" type="date" value={to} min={from} max={toDateInputValue(new Date())} onChange={(e) => setTo(e.target.value)} className="field" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "This month", days: 30 },
            { label: "Last 90 days", days: 90 },
            { label: "This year", days: 365 },
          ].map((q) => (
            <button
              key={q.label}
              onClick={() => {
                const d = new Date();
                d.setDate(d.getDate() - q.days);
                setFrom(toDateInputValue(d));
                setTo(toDateInputValue(new Date()));
              }}
              className="rounded-full border border-chocolate/12 bg-white px-3 py-1.5 text-[0.68rem] font-bold text-chocolate/50 transition hover:border-chocolate/30"
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Orders in range", value: String(summary.orders), icon: ShoppingBag },
          { label: "Verified revenue", value: peso(summary.revenue), icon: FileBarChart },
          { label: "Discounts given", value: peso(summary.discounts), icon: FileSpreadsheet },
          { label: "New customers", value: String(summary.newCustomers), icon: Users },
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

      <div className="grid gap-3 sm:grid-cols-2">
        {reports.map((r) => (
          <div key={r.id} className="flex flex-col rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <span className={cn("grid size-10 place-items-center rounded-xl", r.tone)}>
                <r.icon className="size-5" />
              </span>
              <span className="chip border border-chocolate/10 bg-parchment/40 text-chocolate/45">{r.count}</span>
            </div>
            <p className="mt-3 font-display text-lg text-espresso">{r.title}</p>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-chocolate/50">{r.text}</p>
            <button onClick={r.action} disabled={busy === r.id} className="btn btn-outline btn-sm mt-3 bg-white self-start">
              {busy === r.id ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}
              Download CSV
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-chocolate/10 bg-parchment/30 p-4 text-xs leading-relaxed text-chocolate/50">
        <Package className="mt-0.5 size-4 shrink-0 text-caramel" />
        <p>
          CSV files open cleanly in Excel, Google Sheets and Numbers — currency is plain numbers in
          Philippine pesos. The date range applies to orders and custom requests; customer and
          inventory reports always export the current full list.
        </p>
      </div>
    </div>
  );
}
