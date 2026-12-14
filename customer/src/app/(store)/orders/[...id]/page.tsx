import type { Metadata } from "next";
import OrderDetailClient from "./OrderDetailClient";

// Static-export shell for the order detail route.
//
// `output: "export"` needs a known param to emit the page, so one placeholder is
// generated. Firebase Hosting rewrites every order URL here, and the client
// component reads the real order id from the path and loads it from Firestore.
export const generateStaticParams = () => [{ id: ["_"] }];

export const metadata: Metadata = { title: "Your order" };

export default function OrderDetailPage() {
  return <OrderDetailClient />;
}
