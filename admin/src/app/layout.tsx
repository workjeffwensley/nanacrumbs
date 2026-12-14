import type { Metadata, Viewport } from "next";
import { Fraunces, Karla } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@nanascrumbs/shared/auth";
import { ToastProvider } from "@nanascrumbs/shared/toast";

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
  title: {
    default: "Nana's Crumbs · Back office",
    template: "%s · Nana's Crumbs Admin",
  },
  description: "Business management system for Nana's Crumbs bakery.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f7f1e7",
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${karla.variable}`}>
      <body className="min-h-dvh bg-[#f7f1e7] text-chocolate antialiased">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
