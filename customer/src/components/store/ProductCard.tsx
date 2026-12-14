"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { useCart } from "@/lib/cart";
import { useToast } from "@/lib/toast";
import { cn, peso } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { add, openCart } = useCart();
  const toast = useToast();
  const category = CATEGORIES.find((c) => c.id === product.category);

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-[1.4rem] border border-chocolate/10 bg-[#fffdf9] shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
    >
      <Link href={`/products/${product.slug}`} className="relative block">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-[4/3] w-full"
          imgClassName="group-hover:scale-[1.06]"
          emoji={category?.emoji ?? "🥖"}
          priority={index < 3}
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-cream/90 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-chocolate/75 shadow-sm backdrop-blur"
            >
              {tag}
            </span>
          ))}
        </div>
        {!product.available && (
          <div className="absolute inset-0 grid place-items-center bg-espresso/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-cream px-4 py-2 text-xs font-bold uppercase tracking-widest text-espresso">
              Sold out
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-[1.1rem]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-caramel/80">
              {category?.label ?? product.category}
            </p>
            <h3 className="mt-1 text-pretty font-display text-[1.15rem] font-semibold leading-tight text-espresso">
              <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-2">
                {product.name}
              </Link>
            </h3>
          </div>
        </div>
        <p className="mt-2 line-clamp-2 text-[0.82rem] leading-relaxed text-chocolate/55">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="font-display text-lg font-semibold tracking-tight text-espresso">
              {peso(product.price)}
            </p>
            <p className="text-[0.68rem] font-medium text-chocolate/45">{product.unit}</p>
          </div>
          <button
            disabled={!product.available}
            onClick={() => {
              add(product, 1);
              toast({
                title: `${product.name} added to your bag`,
                description: "You can adjust quantities at checkout.",
              });
              openCart();
            }}
            className={cn(
              "grid size-10 place-items-center rounded-full bg-espresso text-cream transition-all",
              "hover:scale-105 hover:bg-caramel active:scale-95 disabled:cursor-not-allowed disabled:bg-chocolate/20",
            )}
            aria-label={`Add ${product.name} to bag`}
          >
            <Plus className="size-[1.1rem]" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </article>
  );
}
