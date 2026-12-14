import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductsExplorer } from "./ProductsExplorer";

export const metadata: Metadata = {
  title: "Shop the bakery",
  description:
    "Browse sourdough loaves, pastries, cookies and celebration cakes from Nana's Crumbs. Baked in small batches in Quezon City.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="wrap py-16">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-chocolate/10" />
          <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded bg-chocolate/5" />
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-[1.4rem] bg-white/60" />
            ))}
          </div>
        </div>
      }
    >
      <ProductsExplorer />
    </Suspense>
  );
}
