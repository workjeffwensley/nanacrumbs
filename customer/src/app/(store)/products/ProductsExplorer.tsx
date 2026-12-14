"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { data } from "@/lib/data";
import { CATEGORY_SEED, PRODUCT_SEED } from "@/lib/seed";
import { type CategoryDoc, type Product } from "@/lib/types";
import { cn, peso } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

export function ProductsExplorer() {
  const params = useSearchParams();
  const initialCategory = params.get("category") ?? "all";
  const [products, setProducts] = useState<Product[]>(PRODUCT_SEED);
  const [categories, setCategories] = useState<CategoryDoc[]>(CATEGORY_SEED);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>(initialCategory);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<SortKey>("featured");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([data.listProducts(), data.listCategories()])
      .then(([list, cats]) => {
        if (!active) return;
        if (list.length) setProducts(list);
        if (cats.length) setCategories(cats);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (onlyAvailable) list = list.filter((p) => p.available);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q),
      );
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
    }
    return list;
  }, [products, category, query, sort, onlyAvailable]);

  const activeCategory = categories.find((c) => c.id === category);

  return (
    <div className="wrap pb-20 pt-10 md:pt-14">
      <div className="max-w-2xl">
        <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">
          <span className="h-px w-6 bg-crust" /> The bakery counter
        </p>
        <h1 className="text-balance font-display text-4xl leading-[1.02] text-espresso sm:text-[3.2rem]">
          {activeCategory ? activeCategory.label : "Everything we bake"}
        </h1>
        <p className="mt-3 text-pretty text-[0.98rem] leading-relaxed text-chocolate/60">
          {activeCategory
            ? activeCategory.blurb + "."
            : "Breads, pastries, cookies and cakes — all baked in small batches. Order ahead and pick up at the counter."}
        </p>
      </div>

      {/* controls */}
      <div className="sticky top-[4.5rem] z-30 -mx-1 mt-8 rounded-2xl border border-chocolate/10 bg-cream/90 px-2 py-2.5 backdrop-blur-lg">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sourdough, cake, cookies…"
              className="field !rounded-full !border-transparent !bg-white/80 pl-11 pr-10"
              aria-label="Search products"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-chocolate/40 hover:bg-chocolate/5"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 lg:overflow-visible">
            <div className="flex items-center gap-1.5 pr-1">
              <button
                onClick={() => setCategory("all")}
                className={cn(
                  "whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition",
                  category === "all"
                    ? "bg-espresso text-cream"
                    : "bg-white/70 text-chocolate/65 hover:bg-white",
                )}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition",
                    category === c.id
                      ? "bg-espresso text-cream"
                      : "bg-white/70 text-chocolate/65 hover:bg-white",
                  )}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
            <div className="ml-auto flex shrink-0 items-center gap-2 pl-2">
              <label className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-white/70 px-3 py-2 text-xs font-bold text-chocolate/65">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="size-3.5 accent-[#b06f38]"
                />
                In stock
              </label>
              <div className="relative">
                <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-chocolate/40" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-9 appearance-none rounded-full bg-white/70 pl-8 pr-7 text-xs font-bold text-chocolate/70 outline-none"
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="name">A–Z</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[0.55rem] text-chocolate/40">
                  ▼
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-sm text-chocolate/50">
        <p>
          {loading ? "Loading the counter…" : `${filtered.length} ${filtered.length === 1 ? "bake" : "bakes"}`}
          {query && !loading && <> for &ldquo;{query}&rdquo;</>}
        </p>
        <p className="hidden sm:block">Prices in PHP · Pickup only</p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            emoji="🔍"
            title="Nothing on the counter matches that"
            description="Try a different word, or clear the filters to see everything we bake."
            action={
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("all");
                  setOnlyAvailable(false);
                }}
                className="btn btn-primary"
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      )}

      <div className="mt-14 rounded-2xl border border-dashed border-chocolate/20 bg-parchment/40 px-6 py-8 text-center">
        <p className="font-display text-xl text-espresso">Can&apos;t find what you&apos;re after?</p>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-chocolate/60">
          We take custom requests for cakes, trays, and small-batch bakes. Minimum order
          of {peso(800)} for custom items.
        </p>
        <a href="/custom-requests" className="btn btn-outline btn-sm mt-4">
          Request something custom
        </a>
      </div>
    </div>
  );
}
