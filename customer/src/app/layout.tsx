import type { Metadata, Viewport } from "next";
import { Fraunces, Karla } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { ToastProvider } from "@/lib/toast";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "WONK"],
});

const karla = Karla({
  subsets: ["latin"],
  variable: "--font-karla",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nanascrumbs.ph"),
  title: {
    default: "Nana's Crumbs — Small-batch bakery in Quezon City",
    template: "%s · Nana's Crumbs",
  },
  description:
    "Order slow-fermented sourdough, laminated pastries and celebration cakes from Nana's Crumbs. Baked in small batches in Quezon City, ready for pickup.",
  keywords: ["bakery", "sourdough", "pastries", "cakes", "Quezon City", "online ordering"],
  openGraph: {
    title: "Nana's Crumbs",
    description: "Small-batch breads, pastries & cakes, baked with patience and picked up warm.",
    type: "website",
    locale: "en_PH",
  },
};

export const viewport: Viewport = {
  themeColor: "#fdf8f0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${karla.variable}`}>
      <body className="min-h-dvh bg-cream text-chocolate antialiased">
        <AuthProvider>
          <CartProvider>
            <ToastProvider>{children}</ToastProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
