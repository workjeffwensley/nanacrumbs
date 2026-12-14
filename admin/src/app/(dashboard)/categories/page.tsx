"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import type { CategoryDoc, Product } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, slugify } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";

const EMPTY = { label: "", blurb: "", emoji: "🥐", image: "", order: 99 };

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState<CategoryDoc[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CategoryDoc | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const [c, p] = await Promise.all([data.listCategories(), data.listProducts()]);
      setCategories(c);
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

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return map;
  }, [products]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if (form.label.trim().length < 2) {
      toast({ title: "Give the category a name", tone: "error" });
      return;
    }
    setBusy(true);
    try {
      const payload: CategoryDoc = {
        id: form.id || slugify(form.label),
        label: form.label.trim(),
        blurb: form.blurb.trim(),
        emoji: form.emoji || "🥐",
        image: (form.image ?? "").trim(),
        order: Number(form.order) || 0,
      };
      await data.saveCategory(payload);
      await load();
      setForm(null);
      toast({ title: "Category saved" });
    } catch (err: any) {
      toast({ title: "Couldn't save", description: err?.message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function remove(category: CategoryDoc) {
    const count = counts.get(category.id) ?? 0;
    if (count > 0) {
      toast({
        title: "Category still in use",
        description: `${count} product${count > 1 ? "s" : ""} use this category. Move them first.`,
        tone: "error",
      });
      return;
    }
    if (!window.confirm(`Delete the "${category.label}" category?`)) return;
    try {
      await data.deleteCategory(category.id);
      setCategories((prev) => prev.filter((c) => c.id !== category.id));
      toast({ title: "Category deleted" });
    } catch (err: any) {
      toast({ title: "Couldn't delete", description: err?.message, tone: "error" });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Categories</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Organise the menu into sections customers browse on the storefront.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
          </button>
          <button onClick={() => setForm({ ...EMPTY, id: "" })} className="btn btn-primary btn-sm">
            <Plus className="size-3.5" /> Add category
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading
          ? [1, 2, 3].map((i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-white/60" />)
          : categories.map((c) => (
              <div key={c.id} className="overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] shadow-sm">
                <div className="relative">
                  <ProductImage src={c.image ?? undefined} alt={c.label} className="aspect-[2.2/1] w-full" emoji={c.emoji} />
                  <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 text-cream">
                    <span className="text-xl">{c.emoji}</span>
                    <div>
                      <p className="font-display text-lg leading-tight">{c.label}</p>
                      <p className="text-[0.65rem] text-cream/60">{counts.get(c.id) ?? 0} products · order {c.order}</p>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="line-clamp-2 min-h-10 text-xs leading-relaxed text-chocolate/55">{c.blurb || "No description yet."}</p>
                  <div className="mt-3 flex gap-1.5">
                    <button
                      onClick={() => setForm(c)}
                      className="btn btn-outline btn-sm flex-1 !py-1.5 !text-[0.7rem]"
                    >
                      <Pencil className="size-3" /> Edit
                    </button>
                    <button
                      onClick={() => remove(c)}
                      className="grid size-8 place-items-center rounded-full border border-chocolate/10 text-chocolate/40 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${c.label}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
      </div>

      <p className="rounded-2xl border border-dashed border-chocolate/15 bg-parchment/30 px-4 py-3 text-xs text-chocolate/45">
        New categories appear in the product editor and storefront filters. Products keep their
        category when renamed.
      </p>

      {form && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-espresso/45 backdrop-blur-sm" onClick={() => setForm(null)} />
          <form
            onSubmit={save}
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#fffdf9] p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl text-espresso">{form.id ? "Edit category" : "New category"}</h2>
                <p className="text-xs text-chocolate/45">This is how it appears in the menu.</p>
              </div>
              <button type="button" onClick={() => setForm(null)} className="grid size-8 place-items-center rounded-full hover:bg-chocolate/5">
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-[1fr_4.5rem] gap-2">
                <div>
                  <label className="field-label" htmlFor="cat-label">Name</label>
                  <input id="cat-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="field" placeholder="Sourdough & Rustic" />
                </div>
                <div>
                  <label className="field-label" htmlFor="cat-emoji">Emoji</label>
                  <input id="cat-emoji" value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} className="field text-center" maxLength={4} />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="cat-blurb">Short description</label>
                <input id="cat-blurb" value={form.blurb} onChange={(e) => setForm({ ...form, blurb: e.target.value })} className="field" placeholder="Slow-fermented loaves with a crackling crust" />
              </div>
              <div>
                <label className="field-label" htmlFor="cat-image">Cover image URL</label>
                <input id="cat-image" value={form.image ?? ""} onChange={(e) => setForm({ ...form, image: e.target.value })} className="field" placeholder="https://images.unsplash.com/…" />
              </div>
              <div>
                <label className="field-label" htmlFor="cat-order">Display order</label>
                <input id="cat-order" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className="field" />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setForm(null)} className="btn btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={busy} className="btn btn-primary flex-1">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {busy ? "Saving…" : "Save category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
