"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Minus,
  PackageCheck,
  Plus,
  ShoppingBag,
  Sparkles,
  TriangleAlert,
  Wheat,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { data } from "@/lib/data";
import { PRODUCT_SEED } from "@/lib/seed";
import { currentSegment } from "@/lib/usePathSegment";
import { useCart } from "@/lib/cart";
import { useToast } from "@/lib/toast";
import { peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ProductCard } from "@/components/store/ProductCard";

const STORAGE_TIPS =
  "Keep in a paper bag at room temperature for 2 days. For longer storage, slice and freeze in an airtight bag — refresh in a hot oven for 4 minutes.";

export function ProductDetail({
  product: initialProduct,
  related: initialRelated,
}: {
  product?: Product;
  related?: Product[];
}) {
  const [product, setProduct] = useState<Product | null>(initialProduct ?? null);
  const [related, setRelated] = useState<Product[]>(initialRelated ?? []);
  const [loading, setLoading] = useState(!initialProduct);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (initialProduct) return;
    // Static export serves one shell for every product URL, so read the slug
    // from the browser location rather than useParams().
    const slug = currentSegment(2);
    if (!slug) {
      setMissing(true);
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const products = await data.listProducts();
        const found = products.find((p) => p.slug === slug) ?? PRODUCT_SEED.find((p) => p.slug === slug) ?? null;
        if (!active) return;
        if (!found) {
          setMissing(true);
          return;
        }
        setProduct(found);
        const pool = products.length ? products : PRODUCT_SEED;
        setRelated(
          pool
            .filter((p) => p.id !== found.id && p.available)
            .sort((a, b) => Number(b.category === found.category) - Number(a.category === found.category))
            .slice(0, 4),
        );
      } catch {
        if (active) setMissing(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialProduct]);

  if (loading) {
    return (
      <div className="wrap py-20">
        <div className="mx-auto max-w-md space-y-3">
          <div className="h-8 w-2/3 animate-pulse rounded bg-chocolate/10" />
          <div className="h-4 w-full animate-pulse rounded bg-chocolate/5" />
          <div className="h-64 animate-pulse rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (missing || !product) {
    return (
      <div className="wrap py-16 text-center">
        <span className="text-5xl">🥐</span>
        <h1 className="mt-3 font-display text-3xl text-espresso">This bake isn&apos;t on the counter</h1>
        <p className="mt-1 text-sm text-chocolate/55">It may have sold out — try browsing the rest of the menu.</p>
        <Link href="/products" className="btn btn-primary mt-5">
          Browse the bakery
        </Link>
      </div>
    );
  }

  return <ProductDetailBody product={product} related={related} />;
}

function ProductDetailBody({ product, related }: { product: Product; related: Product[] }) {
  const { add, openCart } = useCart();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [openPanel, setOpenPanel] = useState<"ingredients" | "pickup" | "storage" | null>("ingredients");
  const category = CATEGORIES.find((c) => c.id === product.category);

  const addToBag = () => {
    add(product, qty);
    toast({ title: `${qty} × ${product.name} added`, description: "Ready when you are." });
    openCart();
  };

  return (
    <div className="wrap pb-20 pt-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-chocolate/45">
        <Link href="/" className="hover:text-chocolate">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-chocolate">Bakery</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category}`} className="hover:text-chocolate">
          {category?.label}
        </Link>
        <span>/</span>
        <span className="text-chocolate/70">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* imagery */}
        <div>
          <div className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-lift)]">
            <ProductImage
              src={product.image}
              alt={product.name}
              className="aspect-[4/3.4] w-full"
              emoji={category?.emoji ?? "🥖"}
              priority
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-cream/90 px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-wider text-chocolate/75 shadow-sm backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { icon: Wheat, title: "Small batch", text: "Baked to order" },
              { icon: Clock, title: "Fresh", text: "Never frozen" },
              { icon: Leaf, title: "Real butter", text: "No shortcuts" },
            ].map((f) => (
              <div
                key={f.title}
                className="flex flex-col items-center rounded-2xl border border-chocolate/10 bg-[#fffdf9] px-2 py-3 text-center"
              >
                <f.icon className="size-4 text-caramel" />
                <p className="mt-1.5 text-[0.7rem] font-bold text-espresso">{f.title}</p>
                <p className="text-[0.62rem] text-chocolate/45">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* buy panel */}
        <div className="lg:pt-2">
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-caramel">
            {category?.label ?? product.category}
          </p>
          <h1 className="mt-2 text-balance font-display text-[2.2rem] leading-[1.03] text-espresso sm:text-[2.8rem]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="font-display text-2xl font-semibold text-espresso">{peso(product.price)}</span>
            <span className="text-sm text-chocolate/45">/ {product.unit}</span>
            <span className="chip border border-emerald-200 bg-emerald-50 text-emerald-700">
              <Check className="size-3" /> {product.available ? "Available" : "Sold out"}
            </span>
          </div>

          <p className="mt-5 text-pretty text-[0.97rem] leading-relaxed text-chocolate/65">
            {product.description}
          </p>

          <div className="mt-6 rounded-2xl border border-chocolate/10 bg-parchment/40 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-chocolate/45">
                  Quantity
                </p>
                <p className="mt-0.5 text-sm font-semibold text-espresso">
                  {peso(product.price * qty)} total
                </p>
              </div>
              <QuantityStepper value={qty} onChange={setQty} />
            </div>

            <button
              onClick={addToBag}
              disabled={!product.available}
              className="btn btn-primary mt-4 w-full"
            >
              <ShoppingBag className="size-4" />
              Add to bag · {peso(product.price * qty)}
            </button>

            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[0.68rem] text-chocolate/45">
              <PackageCheck className="size-3.5" /> Pick up at the bakery — no delivery
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            {[
              {
                icon: MapPin,
                title: `Ready for pickup in ${product.leadTimeDays === 0 ? "1 day" : `${product.leadTimeDays} day${product.leadTimeDays > 1 ? "s" : ""}`}`,
                text: "Choose your date and time slot at checkout. Tue–Sun, 9am–6pm.",
              },
              {
                icon: Flame,
                title: product.category === "cakes" ? "Made to order for celebrations" : "Baked fresh on pickup day",
                text:
                  product.category === "cakes"
                    ? "Cakes are baked and finished the morning of your pickup. Allow 2–4 days' notice."
                    : "We bake in the morning so your order is as fresh as possible.",
              },
              {
                icon: Sparkles,
                title: "Need a larger quantity?",
                text: "For trays, favours or a custom flavour, send us a custom request and we'll quote you.",
              },
            ].map((row) => (
              <div
                key={row.title}
                className="flex gap-3 rounded-xl border border-chocolate/8 bg-white/60 px-4 py-3"
              >
                <row.icon className="mt-0.5 size-4 shrink-0 text-caramel" />
                <div>
                  <p className="text-sm font-bold text-espresso">{row.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-chocolate/55">{row.text}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/custom-requests"
            className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-crust/40 bg-crust/8 px-4 py-3 text-sm font-semibold text-maple transition hover:bg-crust/15"
          >
            Want it customised? Request a variation
            <Plus className="size-4" />
          </Link>

          {/* accordions */}
          <div className="mt-6 divide-y divide-chocolate/10 overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9]">
            {[
              {
                id: "ingredients" as const,
                title: "Ingredients & allergens",
                body: product.category === "sourdough"
                  ? "Wheat flour, water, sea salt, sourdough culture. May contain traces of sesame from our kitchen. No commercial improvers."
                  : "Wheat flour, cultured butter, eggs, cane sugar, sea salt. Made in a kitchen that handles dairy, eggs, wheat, tree nuts and soy. Please tell us about allergies when ordering.",
              },
              {
                id: "storage" as const,
                title: "How to keep it",
                body: STORAGE_TIPS,
              },
              {
                id: "pickup" as const,
                title: "Pickup & lead time",
                body: `This bake needs ${product.leadTimeDays === 0 ? "at least 1 day" : `${product.leadTimeDays} day${product.leadTimeDays > 1 ? "s" : ""}`} notice. Pickup is at ${"24 Mabini Lane, Brgy. Mariana, Quezon City"} — choose a slot at checkout and we'll text you when it's boxed.`,
              },
            ].map((panel) => {
              const open = openPanel === panel.id;
              return (
                <div key={panel.id}>
                  <button
                    onClick={() => setOpenPanel(open ? null : panel.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                    aria-expanded={open}
                  >
                    <span className="text-sm font-bold text-espresso">{panel.title}</span>
                    {open ? (
                      <Minus className="size-4 text-caramel" />
                    ) : (
                      <ChevronDown className="size-4 text-chocolate/40" />
                    )}
                  </button>
                  {open && (
                    <p className="animate-[fade-in_0.25s_ease] px-4 pb-4 text-xs leading-relaxed text-chocolate/60">
                      {panel.id === "ingredients" && (
                        <TriangleAlert className="mr-1.5 inline size-3.5 text-amber-600" />
                      )}
                      {panel.body}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-caramel">
                Goes well with
              </p>
              <h2 className="mt-1.5 font-display text-2xl text-espresso sm:text-3xl">
                Fill the rest of the box
              </h2>
            </div>
            <Link href="/products" className="hidden text-sm font-bold text-chocolate underline-offset-4 hover:underline sm:block">
              Shop all
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
