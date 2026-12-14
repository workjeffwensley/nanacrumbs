"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  User,
  Wheat,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { data } from "@/lib/data";
import { cn, initials } from "@/lib/utils";

const links = [
  { href: "/products", label: "Shop all" },
  { href: "/products?category=cakes", label: "Cakes" },
  { href: "/custom-requests", label: "Custom orders" },
  { href: "/#story", label: "Our story" },
];

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3101";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const { count, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [announcement, setAnnouncement] = useState(
    "Fresh bakes Tue–Sun · Pickup in Quezon City",
  );
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    data
      .getSettings()
      .then((s) => {
        if (!active) return;
        if (s.announcement?.trim()) setAnnouncement(s.announcement.trim());
        setAcceptingOrders(s.acceptingOrders);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <div className={cn("text-cream/85", acceptingOrders ? "bg-espresso" : "bg-rose-900")}>
        <div className="wrap flex h-9 items-center justify-between gap-4 text-[0.7rem] font-semibold tracking-wide">
          <p className="flex items-center gap-2">
            <span className={cn("inline-block size-1.5 rounded-full", acceptingOrders ? "bg-butter" : "bg-rose-300")} />
            {acceptingOrders ? announcement : "Ordering is paused — we'll be back baking soon"}
          </p>
          <p className="hidden sm:block">
            {acceptingOrders ? "Order 2 days ahead for cakes & custom bakes" : "Follow us for reopening updates"}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-chocolate/10 bg-cream/85 backdrop-blur-xl">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-espresso text-butter shadow-[0_10px_24px_-14px_rgba(42,26,17,0.9)] transition-transform group-hover:-rotate-6">
              <Wheat className="size-5" strokeWidth={1.8} />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[1.35rem] font-semibold tracking-tight text-espresso">
                Nana&apos;s Crumbs
              </span>
              <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.28em] text-caramel">
                Bakery · Est. 2021
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => {
              const active = l.href.startsWith("/products")
                ? pathname === "/products"
                : pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-chocolate/8 text-espresso"
                      : "text-chocolate/70 hover:bg-chocolate/5 hover:text-espresso",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/orders"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-chocolate/70 transition hover:bg-chocolate/5 hover:text-espresso md:inline-flex"
            >
              Track order
            </Link>

            <button
              onClick={openCart}
              className="relative grid size-10 place-items-center rounded-full border border-chocolate/12 bg-white/60 text-chocolate transition hover:border-chocolate/30 hover:bg-white"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="size-[1.15rem]" strokeWidth={1.8} />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-caramel px-1 text-[0.65rem] font-bold leading-5 text-white shadow">
                  {count}
                </span>
              )}
            </button>

            {loading ? (
              <div className="size-10 animate-pulse rounded-full bg-chocolate/10" />
            ) : user ? (
              <div className="relative" ref={accountRef}>
                <button
                  onClick={() => setAccountOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-chocolate/12 bg-white/60 py-1 pl-1 pr-2.5 transition hover:border-chocolate/30 hover:bg-white"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-crust/25 text-xs font-bold text-maple">
                    {initials(user.name)}
                  </span>
                  <span className="hidden max-w-24 truncate text-sm font-semibold sm:block">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="size-3.5 opacity-50" />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.6rem)] w-60 overflow-hidden rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-2 shadow-[var(--shadow-lift)]"
                  >
                    <div className="border-b border-chocolate/8 px-3 pb-2.5 pt-1.5">
                      <p className="truncate text-sm font-bold text-espresso">{user.name}</p>
                      <p className="truncate text-xs text-chocolate/55">{user.email}</p>
                    </div>
                    <Link
                      href="/account"
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-chocolate/80 transition hover:bg-chocolate/5"
                      role="menuitem"
                    >
                      <User className="size-4" /> My profile
                    </Link>
                    <Link
                      href="/orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-chocolate/80 transition hover:bg-chocolate/5"
                      role="menuitem"
                    >
                      <Package className="size-4" /> My orders
                    </Link>
                    {user.role === "admin" && (
                      <a
                        href={ADMIN_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-caramel transition hover:bg-crust/10"
                        role="menuitem"
                      >
                        <LayoutDashboard className="size-4" /> Admin dashboard
                      </a>
                    )}
                    <button
                      onClick={async () => {
                        await signOut();
                        setAccountOpen(false);
                        router.push("/");
                      }}
                      className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-chocolate/60 transition hover:bg-rose-50 hover:text-rose-700"
                      role="menuitem"
                    >
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm hidden sm:inline-flex">
                Sign in
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-full text-chocolate lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-espresso/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-[min(88vw,22rem)] animate-[fade-in_0.25s_ease] flex-col bg-cream shadow-2xl">
            <div className="flex items-center justify-between border-b border-chocolate/10 px-5 py-4">
              <span className="font-display text-xl text-espresso">Menu</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="grid size-9 place-items-center rounded-full hover:bg-chocolate/5"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 p-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-xl px-4 py-3 text-base font-semibold text-chocolate/80 transition hover:bg-chocolate/5 hover:text-espresso"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/orders"
                className="rounded-xl px-4 py-3 text-base font-semibold text-chocolate/80 transition hover:bg-chocolate/5"
              >
                Track order
              </Link>
              <Link
                href="/account"
                className="rounded-xl px-4 py-3 text-base font-semibold text-chocolate/80 transition hover:bg-chocolate/5"
              >
                My profile
              </Link>
              {user?.role === "admin" && (
                <a
                  href={ADMIN_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl px-4 py-3 text-base font-semibold text-caramel transition hover:bg-crust/10"
                >
                  Admin dashboard ↗
                </a>
              )}
            </nav>
            <div className="mt-auto border-t border-chocolate/10 p-4">
              {user ? (
                <button
                  onClick={async () => {
                    await signOut();
                    setMobileOpen(false);
                    router.push("/");
                  }}
                  className="btn btn-outline w-full"
                >
                  <LogOut className="size-4" /> Sign out
                </button>
              ) : (
                <div className="grid gap-2">
                  <Link href="/login" className="btn btn-primary w-full">
                    Sign in
                  </Link>
                  <Link href="/register" className="btn btn-outline w-full">
                    Create an account
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
