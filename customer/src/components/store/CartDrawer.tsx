"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";

export function CartDrawer() {
  const { items, subtotal, count, isOpen, closeCart, setQty, remove } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="absolute inset-0 animate-[fade-in_0.25s_ease] bg-espresso/45 backdrop-blur-[2px]"
        onClick={closeCart}
      />
      <aside className="absolute inset-y-0 right-0 flex w-[min(94vw,26rem)] animate-[fade-up_0.35s_cubic-bezier(0.22,1,0.36,1)] flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-chocolate/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="size-5 text-caramel" />
            <h2 className="font-display text-xl text-espresso">
              Your bag <span className="text-sm font-sans font-semibold text-chocolate/45">({count})</span>
            </h2>
          </div>
          <button
            onClick={closeCart}
            className="grid size-9 place-items-center rounded-full transition hover:bg-chocolate/6"
            aria-label="Close bag"
          >
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-parchment text-4xl">🥐</span>
            <div>
              <p className="font-display text-2xl text-espresso">Your bag is empty</p>
              <p className="mt-1 text-sm text-chocolate/60">
                Warm croissants and crackly sourdough are waiting.
              </p>
            </div>
            <Link href="/products" onClick={closeCart} className="btn btn-primary">
              Browse the bakery
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="space-y-4">
                {items.map((item) => (
                  <li key={item.productId} className="flex gap-3.5">
                    <Link href={`/products/${item.slug}`} onClick={closeCart} className="shrink-0">
                      <ProductImage
                        src={item.image}
                        alt={item.name}
                        className="size-20 rounded-xl"
                        imgClassName="hover:scale-105"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-bold leading-snug text-espresso hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => remove(item.productId)}
                          className="shrink-0 rounded-full p-1 text-chocolate/35 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-chocolate/50">
                        {peso(item.price)} each
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-full border border-chocolate/15 bg-white/70">
                          <button
                            onClick={() => setQty(item.productId, item.qty - 1)}
                            className="grid size-7 place-items-center rounded-full transition hover:bg-chocolate/5"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular">{item.qty}</span>
                          <button
                            onClick={() => setQty(item.productId, item.qty + 1)}
                            className="grid size-7 place-items-center rounded-full transition hover:bg-chocolate/5"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold tabular">{peso(item.price * item.qty)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-chocolate/10 bg-[#fffdf9] px-5 py-4">
              <div className="mb-1 flex items-center justify-between text-sm text-chocolate/60">
                <span>Subtotal</span>
                <span className="font-bold text-espresso">{peso(subtotal)}</span>
              </div>
              <p className="mb-3 text-[0.7rem] text-chocolate/45">
                Pickup only · Pay with GCash, bank transfer or cash
              </p>
              <div className="grid gap-2">
                <Link href="/checkout" onClick={closeCart} className="btn btn-primary w-full">
                  Checkout · {peso(subtotal)}
                </Link>
                <Link href="/cart" onClick={closeCart} className="btn btn-ghost w-full text-sm">
                  View full bag
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
