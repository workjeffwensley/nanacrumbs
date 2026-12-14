"use client";

import Link from "next/link";
import { ArrowRight, Info, ShieldCheck, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { EmptyState } from "@/components/ui/EmptyState";
import { SITE } from "@/lib/site";

export default function CartPage() {
  const { items, subtotal, count, setQty, remove, clear, ready } = useCart();

  if (!ready) {
    return (
      <div className="wrap py-16">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-chocolate/10" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="h-72 animate-pulse rounded-3xl bg-white/60" />
          <div className="h-72 animate-pulse rounded-3xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap py-16">
        <h1 className="font-display text-4xl text-espresso">Your bag</h1>
        <div className="mt-8">
          <EmptyState
            emoji="🥐"
            title="Your bag is empty"
            description="You haven't added anything yet. The croissants are particularly persuasive."
            action={
              <Link href="/products" className="btn btn-primary">
                Browse the bakery <ArrowRight className="size-4" />
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Almost there</p>
          <h1 className="mt-1.5 font-display text-4xl text-espresso">Your bag</h1>
          <p className="mt-1 text-sm text-chocolate/50">
            {count} {count === 1 ? "item" : "items"} · pickup at {SITE.address}
          </p>
        </div>
        <button onClick={clear} className="text-xs font-semibold text-chocolate/45 underline-offset-4 hover:text-rose-600 hover:underline">
          Clear bag
        </button>
      </div>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="card divide-y divide-chocolate/8 overflow-hidden">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/products/${item.slug}`} className="shrink-0">
                <ProductImage
                  src={item.image}
                  alt={item.name}
                  className="size-24 rounded-xl sm:size-28"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-display text-lg leading-tight text-espresso hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs font-semibold text-chocolate/45">
                      {peso(item.price)} each
                    </p>
                  </div>
                  <button
                    onClick={() => remove(item.productId)}
                    className="rounded-full p-1.5 text-chocolate/30 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                  <QuantityStepper value={item.qty} onChange={(n) => setQty(item.productId, n)} size="sm" />
                  <span className="font-display text-lg font-semibold text-espresso">
                    {peso(item.price * item.qty)}
                  </span>
                </div>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 bg-parchment/30 px-5 py-4">
            <Link href="/products" className="text-sm font-bold text-chocolate underline-offset-4 hover:underline">
              ← Continue shopping
            </Link>
            <p className="text-sm text-chocolate/55">
              Subtotal <span className="ml-1 font-bold text-espresso">{peso(subtotal)}</span>
            </p>
          </div>
        </div>

        <aside className="card sticky top-24 p-5 sm:p-6">
          <h2 className="font-display text-xl text-espresso">Order summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-chocolate/65">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-espresso">{peso(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-chocolate/65">
              <dt>Pickup fee</dt>
              <dd className="font-semibold text-emerald-700">Free</dd>
            </div>
            <div className="flex justify-between text-chocolate/65">
              <dt>Payment</dt>
              <dd className="text-right text-xs font-semibold">GCash · Bank · Cash</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-chocolate/10 pt-4">
            <span className="text-sm font-bold text-espresso">Total</span>
            <span className="font-display text-2xl font-semibold text-espresso">{peso(subtotal)}</span>
          </div>

          <Link href="/checkout" className="btn btn-primary mt-5 w-full">
            Continue to checkout <ArrowRight className="size-4" />
          </Link>

          <div className="mt-4 space-y-2.5 text-[0.7rem] leading-snug text-chocolate/50">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-caramel" />
              You&apos;ll choose a pickup date, time and payment method at checkout.
            </p>
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 size-3.5 shrink-0 text-caramel" />
              Cakes and custom items need 2–4 days&apos; notice. Same-week slots are limited.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
