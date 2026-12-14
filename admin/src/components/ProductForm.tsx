"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Save, X } from "lucide-react";
import type { CategoryDoc, Product } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, slugify } from "@/lib/utils";

const EMPTY = {
  name: "",
  slug: "",
  description: "",
  price: "",
  category: "sourdough",
  image: "",
  tags: "",
  unit: "1 piece",
  stock: "10",
  leadTimeDays: "1",
  available: true,
  featured: false,
};

export function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product?: Product | null;
  categories: CategoryDoc[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [form, setForm] = useState(() =>
    product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: String(product.price),
          category: product.category,
          image: product.image,
          tags: product.tags.join(", "),
          unit: product.unit,
          stock: String(product.stock),
          leadTimeDays: String(product.leadTimeDays),
          available: product.available,
          featured: product.featured,
        }
      : { ...EMPTY, category: categories[0]?.id ?? "sourdough" },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Give the product a name.");
    if (!form.price || Number(form.price) <= 0) return setError("Set a price greater than zero.");
    if (form.description.trim().length < 10) return setError("Add a short description (at least 10 characters).");

    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        unit: form.unit.trim() || "1 piece",
        stock: Number(form.stock) || 0,
        leadTimeDays: Number(form.leadTimeDays) || 0,
        available: form.available,
        featured: form.featured,
      };
      if (product) {
        await data.updateProduct(product.id, payload);
        toast({ title: `${payload.name} updated` });
      } else {
        await data.createProduct(payload);
        toast({ title: `${payload.name} added to the menu` });
      }
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message ?? "Couldn't save the product.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-espresso/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#fffdf9] shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-chocolate/8 bg-[#fffdf9]/95 px-5 py-4 backdrop-blur">
          <div>
            <h2 className="font-display text-xl text-espresso">{product ? "Edit product" : "Add a new product"}</h2>
            <p className="text-xs text-chocolate/45">This appears on the storefront menu.</p>
          </div>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-chocolate/5" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="pf-name">Product name</label>
              <input id="pf-name" value={form.name} onChange={(e) => set("name", e.target.value)} className="field" placeholder="Country Sourdough" />
            </div>
            <div>
              <label className="field-label" htmlFor="pf-slug">URL slug</label>
              <input
                id="pf-slug"
                value={form.slug}
                onChange={(e) => set("slug", e.target.value)}
                onFocus={() => {
                  if (!form.slug) set("slug", slugify(form.name));
                }}
                className="field"
                placeholder="country-sourdough"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="pf-cat">Category</label>
              <select id="pf-cat" value={form.category} onChange={(e) => set("category", e.target.value)} className="field">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="pf-price">Price (₱)</label>
              <input id="pf-price" type="number" min={1} value={form.price} onChange={(e) => set("price", e.target.value)} className="field" placeholder="280" />
            </div>
            <div>
              <label className="field-label" htmlFor="pf-unit">Unit / size</label>
              <input id="pf-unit" value={form.unit} onChange={(e) => set("unit", e.target.value)} className="field" placeholder="800g loaf" />
            </div>
            <div>
              <label className="field-label" htmlFor="pf-stock">Stock on hand</label>
              <input id="pf-stock" type="number" min={0} value={form.stock} onChange={(e) => set("stock", e.target.value)} className="field" />
            </div>
            <div>
              <label className="field-label" htmlFor="pf-lead">Lead time (days)</label>
              <input id="pf-lead" type="number" min={0} value={form.leadTimeDays} onChange={(e) => set("leadTimeDays", e.target.value)} className="field" />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="pf-image">Image URL</label>
              <div className="flex gap-2">
                <input id="pf-image" value={form.image} onChange={(e) => set("image", e.target.value)} className="field" placeholder="https://images.unsplash.com/…" />
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-parchment text-chocolate/40">
                  <ImagePlus className="size-5" />
                </span>
              </div>
              {form.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image} alt="Preview" className="mt-2 h-28 w-full rounded-xl border border-chocolate/10 object-cover" />
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="pf-desc">Description</label>
              <textarea id="pf-desc" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className="field resize-none" placeholder="What makes this bake special? Ingredients, texture, best way to enjoy it…" />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="pf-tags">Tags (comma separated)</label>
              <input id="pf-tags" value={form.tags} onChange={(e) => set("tags", e.target.value)} className="field" placeholder="Bestseller, Vegan, Pre-order" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => set("available", !form.available)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition",
                form.available ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-chocolate/15 bg-white text-chocolate/50",
              )}
            >
              <span className={cn("size-2 rounded-full", form.available ? "bg-emerald-500" : "bg-chocolate/25")} />
              {form.available ? "Available on the menu" : "Hidden / sold out"}
            </button>
            <button
              type="button"
              onClick={() => set("featured", !form.featured)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition",
                form.featured ? "border-amber-200 bg-amber-50 text-amber-800" : "border-chocolate/15 bg-white text-chocolate/50",
              )}
            >
              <span className={cn("size-2 rounded-full", form.featured ? "bg-amber-500" : "bg-chocolate/25")} />
              {form.featured ? "Featured on home page" : "Not featured"}
            </button>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">{error}</p>
          )}

          <div className="flex gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={busy} className="btn btn-primary flex-1">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {busy ? "Saving…" : product ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
