"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  Loader2,
  Minus,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";

export default function AdminInventoryPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setProducts(await data.listProducts());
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
    const units = products.reduce((s, p) => s + p.stock, 0);
    const value = products.reduce((s, p) => s + p.stock * p.price, 0);
    return {
      units,
      value,
      low: products.filter((p) => p.stock > 0 && p.stock <= 10).length,
      out: products.filter((p) => p.stock === 0).length,
    };
  }, [products]);

  const filtered = useMemo(() => {
    let list = products;
    if (lowOnly) list = list.filter((p) => p.stock <= 10);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.category.includes(q));
    }
    return list.sort((a, b) => a.stock - b.stock);
  }, [products, search, lowOnly]);

  async function setStock(product: Product, next: number) {
    const stock = Math.max(0, Math.round(next));
    if (stock === product.stock) return;
    setBusyId(product.id);
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock } : p)));
    try {
      await data.updateProduct(product.id, { stock });
    } catch (err: any) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock: product.stock } : p)));
      toast({ title: "Couldn't update stock", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Inventory</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Track stock on hand and flag items that need a bake.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Units on hand", value: String(stats.units), icon: Boxes, tone: "bg-crust/15 text-maple" },
          { label: "Inventory value", value: peso(stats.value), icon: Wallet, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Low stock", value: String(stats.low), icon: AlertTriangle, tone: "bg-amber-100 text-amber-700" },
          { label: "Out of stock", value: String(stats.out), icon: PackageCheck, tone: "bg-rose-100 text-rose-700" },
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
            placeholder="Search products…"
            className="field !border-transparent !bg-parchment/40 pl-10"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-full bg-parchment/40 px-3.5 py-2 text-xs font-bold text-chocolate/60">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="size-3.5 accent-[#b06f38]" />
          Low stock only
        </label>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="hidden grid-cols-[2.2fr_1fr_1.4fr_0.9fr] gap-3 border-b border-chocolate/8 bg-parchment/30 px-4 py-2.5 text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40 lg:grid">
            <span>Product</span>
            <span>Category</span>
            <span>Stock adjustment</span>
            <span className="text-right">Status</span>
          </div>
          {filtered.map((product) => {
            const catTone =
              product.stock === 0
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : product.stock <= 10
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700";
            return (
              <div key={product.id} className="grid gap-3 border-b border-chocolate/8 px-4 py-3 last:border-0 lg:grid-cols-[2.2fr_1fr_1.4fr_0.9fr] lg:items-center">
                <div className="flex items-center gap-3">
                  <ProductImage src={product.image} alt={product.name} className="size-12 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-espresso">{product.name}</p>
                    <p className="text-[0.65rem] text-chocolate/45">
                      {peso(product.price)} / {product.unit} · {busyId === product.id ? "saving…" : `value ${peso(product.stock * product.price)}`}
                    </p>
                  </div>
                </div>
                <p className="text-xs capitalize text-chocolate/55">{product.category.replace("-", " ")}</p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setStock(product, product.stock - 1)}
                    className="grid size-8 place-items-center rounded-lg border border-chocolate/12 bg-white text-chocolate/60 hover:bg-parchment"
                    aria-label="Decrease stock"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <input
                    key={product.stock + product.id}
                    type="number"
                    min={0}
                    defaultValue={product.stock}
                    onBlur={(e) => setStock(product, Number(e.target.value))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                    }}
                    className="field !w-20 !py-1.5 text-center !text-sm font-bold"
                    aria-label={`Stock for ${product.name}`}
                  />
                  <button
                    onClick={() => setStock(product, product.stock + 1)}
                    className="grid size-8 place-items-center rounded-lg border border-chocolate/12 bg-white text-chocolate/60 hover:bg-parchment"
                    aria-label="Increase stock"
                  >
                    <Plus className="size-3.5" />
                  </button>
                  <button
                    onClick={() => setStock(product, product.stock + 6)}
                    className="rounded-lg border border-chocolate/12 bg-white px-2 py-1.5 text-[0.65rem] font-bold text-chocolate/55 hover:bg-parchment"
                  >
                    +6
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 lg:justify-end">
                  <span className={cn("chip border", catTone)}>
                    {product.stock === 0 ? "Out of stock" : product.stock <= 10 ? "Low" : "Healthy"}
                  </span>
                  {busyId === product.id && <Loader2 className="size-3.5 animate-spin text-caramel" />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="rounded-2xl border border-dashed border-chocolate/15 bg-parchment/30 px-4 py-3 text-xs leading-relaxed text-chocolate/45">
        Stock changes save automatically. Products at zero remain visible as sold out on the
        storefront unless you hide them from the Products page.
      </p>
    </div>
  );
}
