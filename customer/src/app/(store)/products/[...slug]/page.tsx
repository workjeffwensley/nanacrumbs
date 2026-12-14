import type { Metadata } from "next";
import { ProductDetail } from "./ProductView";

// Static-export shell for the product detail route.
//
// One placeholder page is generated at build time; Firebase Hosting rewrites
// every product URL here, and ProductView reads the real slug and loads the
// live product from Firestore in the browser.
export const generateStaticParams = () => [{ slug: ["_"] }];

export const metadata: Metadata = {
  title: "Shop the bakery",
  description:
    "Sourdough loaves, pastries, cookies and celebration cakes from Nana's Crumbs — baked in small batches in Quezon City.",
};

export default function ProductPage() {
  return <ProductDetail />;
}
