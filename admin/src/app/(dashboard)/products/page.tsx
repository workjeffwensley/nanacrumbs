"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  CircleSlash,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { CategoryDoc, Product } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";
import { ProductForm } from "@/components/ProductForm";

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([data.listProducts(), data.listCategories()]);
      setProducts(p);
      setCategories(c);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q),
      );
    }
    return list;
  }, [products, category, search]);

  const stats = useMemo(
    () => ({
      total: products.length,
      available: products.filter((p) => p.available).length,
      low: products.filter((p) => p.stock <= 10).length,
      featured: products.filter((p) => p.featured).length,
    }),
    [products],
  );

  async function toggle(id: string, patch: Partial<Product>, label: string) {
    setBusyId(id);
    try {
      await data.updateProduct(id, patch);
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      toast({ title: label, tone: "info" });
    } catch (err: any) {
      toast({ title: "Couldn't update", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  async function remove(product: Product) {
    if (!window.confirm(`Remove "${product.name}" from the menu? This can't be undone.`)) return;
    setBusyId(product.id);
    try {
      await data.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast({ title: `${product.name} removed` });
    } catch (err: any) {
      toast({ title: "Couldn't remove", description: err?.message, tone: "error" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Products</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Manage the menu, pricing, availability and what gets featured.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
            className="btn btn-primary btn-sm"
          >
            <Plus className="size-3.5" /> Add product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Menu items", value: stats.total, icon: BadgeCheck },
          { label: "Available now", value: stats.available, icon: BadgeCheck },
          { label: "Low stock", value: stats.low, icon: CircleSlash },
          { label: "Featured", value: stats.featured, icon: Star },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{s.label}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-espresso">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-3 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the menu…"
            className="field !border-transparent !bg-parchment/40 pl-10"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-chocolate/35">
              <X className="size-4" />
            </button>
          )}
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="field !w-auto !border-chocolate/10 !bg-white/70 !py-2 !text-xs"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-chocolate/20 bg-parchment/30 py-16 text-center">
          <span className="text-4xl">🧁</span>
          <p className="mt-2 font-display text-xl text-espresso">No products here</p>
          <p className="text-sm text-chocolate/45">Try another search, or add a new bake.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
          <div className="hidden grid-cols-[2.2fr_1fr_0.8fr_0.8fr_1.4fr] gap-3 border-b border-chocolate/8 bg-parchment/30 px-4 py-2.5 text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40 lg:grid">
            <span>Product</span>
            <span>Category</span>
            <span>Price</span>
            <span>Stock</span>
            <span className="text-right">Status &amp; actions</span>
          </div>
          {filtered.map((product) => {
            const cat = categories.find((c) => c.id === product.category);
            const busy = busyId === product.id;
            return (
              <div
                key={product.id}
                className="grid gap-3 border-b border-chocolate/8 px-4 py-3 last:border-0 lg:grid-cols-[2.2fr_1fr_0.8fr_0.8fr_1.4fr] lg:items-center"
              >
                <div className="flex items-center gap-3">
                  <ProductImage src={product.image} alt={product.name} className="size-14 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-espresso">{product.name}</p>
                    <p className="truncate text-[0.68rem] text-chocolate/45">
                      {product.unit} · {product.leadTimeDays}d lead · {product.tags.join(", ") || "No tags"}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-chocolate/60">{cat?.emoji} {cat?.label ?? product.category}</p>
                <p className="text-sm font-bold text-espresso">{peso(product.price)}</p>
                <p className={cn("text-sm font-bold", product.stock <= 5 ? "text-rose-600" : product.stock <= 10 ? "text-amber-600" : "text-chocolate/70")}>
                  {product.stock}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 lg:justify-end">
                  <button
                    onClick={() => toggle(product.id, { available: !product.available }, product.available ? `${product.name} hidden` : `${product.name} available`)}
                    disabled={busy}
                    className={cn(
                      "chip border transition",
                      product.available
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-chocolate/15 bg-stone-100 text-stone-500",
                    )}
                  >
                    {product.available ? <BadgeCheck className="size-3" /> : <CircleSlash className="size-3" />}
                    {product.available ? "Live" : "Hidden"}
                  </button>
                  <button
                    onClick={() => toggle(product.id, { featured: !product.featured }, product.featured ? `${product.name} unfeatured` : `${product.name} featured`)}
                    disabled={busy}
                    className={cn(
                      "grid size-7 place-items-center rounded-lg border transition",
                      product.featured ? "border-amber-200 bg-amber-50 text-amber-600" : "border-chocolate/10 bg-white text-chocolate/30 hover:text-amber-600",
                    )}
                    aria-label="Toggle featured"
                  >
                    <Star className={cn("size-3.5", product.featured && "fill-current")} />
                  </button>
                  <button
                    onClick={() => {
                      setEditing(product);
                      setEditorOpen(true);
                    }}
                    className="grid size-7 place-items-center rounded-lg border border-chocolate/10 bg-white text-chocolate/50 transition hover:text-espresso"
                    aria-label="Edit product"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    onClick={() => remove(product)}
                    disabled={busy}
                    className="grid size-7 place-items-center rounded-lg border border-chocolate/10 bg-white text-chocolate/40 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete product"
                  >
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editorOpen && (
        <ProductForm
          product={editing}
          categories={categories}
          onClose={() => setEditorOpen(false)}
          onSaved={load}
        />
      )}
    </div>
  );
}
