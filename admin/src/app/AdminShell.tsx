"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Boxes,
  CakeSlice,
  CalendarDays,
  ChevronRight,
  FileBarChart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Percent,
  Settings,
  ShoppingBag,
  Sparkles,
  Tags,
  Users,
  Wheat,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { demoMode } from "@/lib/data";
import { cn, initials } from "@/lib/utils";

const CUSTOMER_URL = process.env.NEXT_PUBLIC_CUSTOMER_URL || "http://localhost:3100";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/orders", label: "Orders", icon: ShoppingBag },
  { href: "/products", label: "Products", icon: CakeSlice },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/requests", label: "Custom requests", icon: Sparkles },
  { href: "/pickups", label: "Pickup schedule", icon: CalendarDays },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/promotions", label: "Promotions", icon: Percent },
  { href: "/analytics", label: "Sales analytics", icon: BarChart3 },
  { href: "/reports", label: "Reports", icon: FileBarChart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f1e7]">
        <div className="flex items-center gap-2 text-sm font-semibold text-chocolate/50">
          <Loader2 className="size-4 animate-spin" /> Opening the back office…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f1e7] px-4">
        <div className="w-full max-w-md rounded-3xl border border-chocolate/10 bg-[#fffdf9] p-8 text-center shadow-[var(--shadow-lift)]">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-espresso text-butter">
            <Wheat className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl text-espresso">Bakery back office</h1>
          <p className="mt-2 text-sm text-chocolate/55">
            This area is for Nana&apos;s Crumbs staff. Sign in with an admin account to continue.
          </p>
          <Link href="/login?next=/" className="btn btn-primary mt-6 w-full">
            Sign in as admin
          </Link>
          <a
            href={CUSTOMER_URL}
            className="mt-3 inline-block text-xs font-semibold text-chocolate/45 hover:text-chocolate"
          >
            ← Back to the bakery
          </a>
          {demoMode && (
            <p className="mt-5 rounded-xl border border-dashed border-crust/40 bg-crust/8 px-3 py-2 text-[0.7rem] text-chocolate/60">
              Demo admin: <strong>admin@nanascrumbs.ph</strong> / <strong>nanacrumbs</strong>
            </p>
          )}
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="grid min-h-dvh place-items-center bg-[#f7f1e7] px-4">
        <div className="w-full max-w-md rounded-3xl border border-chocolate/10 bg-[#fffdf9] p-8 text-center shadow-[var(--shadow-lift)]">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-rose-100 text-rose-600">
            <X className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl text-espresso">Customer account</h1>
          <p className="mt-2 text-sm text-chocolate/55">
            You&apos;re signed in as {user.email}, which doesn&apos;t have admin access.
            Sign out and use an admin account.
          </p>
          <button
            onClick={async () => {
              await signOut();
              router.push("/login?next=/");
            }}
            className="btn btn-primary mt-6 w-full"
          >
            Switch account
          </button>
          <a
            href={CUSTOMER_URL}
            className="mt-3 inline-block text-xs font-semibold text-chocolate/45 hover:text-chocolate"
          >
            ← Back to the bakery
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#f7f1e7]">
      {/* sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-chocolate/10 bg-espresso text-cream lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-espresso/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 animate-[fade-in_0.2s_ease] flex-col bg-espresso text-cream">
            <SidebarContent pathname={pathname} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-chocolate/10 bg-[#f7f1e7]/90 px-4 backdrop-blur-lg sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="grid size-9 place-items-center rounded-xl border border-chocolate/12 bg-white/60 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="size-4" />
            </button>
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-caramel">Back office</p>
              <p className="text-sm font-bold text-espresso">
                {NAV.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)))?.label ?? "Dashboard"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {demoMode && (
              <span className="hidden rounded-full border border-crust/40 bg-crust/10 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-wider text-maple sm:inline">
                Demo data
              </span>
            )}
            <a
              href={CUSTOMER_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-chocolate/12 bg-white/60 px-3 py-1.5 text-xs font-semibold text-chocolate/60 transition hover:bg-white sm:inline-flex"
            >
              <ArrowLeft className="size-3.5" /> View bakery <ArrowUpRight className="size-3" />
            </a>
            <div className="flex items-center gap-2 rounded-full border border-chocolate/12 bg-white/60 py-1 pl-1 pr-2.5">
              <span className="grid size-7 place-items-center rounded-full bg-espresso text-[0.6rem] font-bold text-butter">
                {initials(user.name)}
              </span>
              <span className="hidden text-xs font-bold text-espresso sm:block">{user.name.split(" ")[0]}</span>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { signOut, user } = useAuth();
  const router = useRouter();

  return (
    <>
      <div className="flex items-center gap-3 border-b border-cream/10 px-5 py-5">
        <span className="grid size-10 place-items-center rounded-xl bg-cream/10 text-butter">
          <Wheat className="size-5" />
        </span>
        <div>
          <p className="font-display text-lg leading-tight text-cream">Nana&apos;s Crumbs</p>
          <p className="text-[0.55rem] font-bold uppercase tracking-[0.24em] text-butter/60">
            Business manager
          </p>
        </div>
      </div>

      <nav className="hide-scrollbar flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold transition",
                active
                  ? "bg-cream/12 text-cream shadow-inner"
                  : "text-cream/55 hover:bg-cream/6 hover:text-cream",
              )}
            >
              <item.icon className={cn("size-4", active ? "text-butter" : "text-cream/40 group-hover:text-butter/70")} />
              {item.label}
              {active && <ChevronRight className="ml-auto size-3.5 text-butter/60" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cream/10 p-3">
        <div className="mb-2 rounded-xl bg-cream/6 px-3 py-2.5">
          <p className="truncate text-xs font-bold text-cream">{user?.name}</p>
          <p className="truncate text-[0.65rem] text-cream/45">{user?.email}</p>
        </div>
        <a
          href={CUSTOMER_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-cream/50 transition hover:bg-cream/6 hover:text-cream"
        >
          <ArrowLeft className="size-3.5" /> View storefront
        </a>
        <button
          onClick={async () => {
            await signOut();
            router.push("/login");
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-cream/50 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </>
  );
}
