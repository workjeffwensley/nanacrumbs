"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Wheat } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { demoMode } from "@/lib/data";

export default function AdminLoginPage() {
  const { signIn, signOut, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user?.role === "admin") router.replace("/");
  }, [loading, user, router]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const account = await signIn(email, password);
      if (account.role !== "admin") {
        await signOut();
        setError("That account is a customer account. Use an admin account for the back office.");
        setBusy(false);
        return;
      }
      router.replace("/");
    } catch (err: any) {
      setError(err?.message ?? "Unable to sign in.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-espresso p-10 text-cream lg:flex">
        <div
          aria-hidden
          className="absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/85 to-espresso/40" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-cream/10 text-butter backdrop-blur">
            <Wheat className="size-5" />
          </span>
          <div>
            <p className="font-display text-xl text-cream">Nana&apos;s Crumbs</p>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-butter/70">
              Business manager
            </p>
          </div>
        </div>
        <div className="relative max-w-md">
          <p className="font-display text-[2.5rem] leading-[1.05] text-cream">
            Every loaf, every order, every peso — in one place.
          </p>
          <p className="mt-5 text-sm leading-relaxed text-cream/55">
            Verify payments, plan the bake, watch stock and keep the pickup counter
            running smoothly. This is the bakery&apos;s back office.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[0.65rem] font-semibold uppercase tracking-wider text-cream/45">
            <span>Orders &amp; payments</span>
            <span>Inventory</span>
            <span>Analytics</span>
          </div>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-cream/35">
          <ShieldCheck className="size-3.5" /> Staff access only
        </p>
      </div>

      <div className="flex flex-col bg-[#f7f1e7]">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold text-chocolate/60 lg:invisible">
            <Wheat className="size-4 text-caramel" /> Admin
          </Link>
          <a
            href={process.env.NEXT_PUBLIC_CUSTOMER_URL || "http://localhost:3100"}
            className="text-sm font-semibold text-chocolate/50 hover:text-chocolate"
          >
            ← Back to the bakery
          </a>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-14 pt-2 sm:px-8">
          <div className="w-full max-w-md">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Back office</p>
            <h1 className="mt-2 font-display text-4xl leading-tight text-espresso">Sign in to manage the bakery</h1>
            <p className="mt-2 text-sm text-chocolate/55">
              Admin accounts only. Customer accounts should use the storefront.
            </p>

            <form onSubmit={onSubmit} className="mt-7 space-y-4">
              <div>
                <label className="field-label" htmlFor="admin-email">Email address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field bg-[#fffdf9] pl-10"
                    placeholder="admin@nanascrumbs.ph"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="admin-password">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
                  <input
                    id="admin-password"
                    type={show ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field bg-[#fffdf9] pl-10 pr-10"
                    placeholder="Your password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-chocolate/35 hover:text-chocolate"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy} className="btn btn-primary w-full">
                {busy && <Loader2 className="size-4 animate-spin" />}
                {busy ? "Signing in…" : "Sign in to back office"}
              </button>
            </form>

            {demoMode && (
              <div className="mt-5 rounded-xl border border-dashed border-crust/40 bg-crust/10 p-3.5">
                <p className="text-[0.65rem] font-bold uppercase tracking-wider text-maple">
                  Demo mode · admin account
                </p>
                <div className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-[#fffdf9] px-2.5 py-2">
                  <div>
                    <p className="text-[0.72rem] font-semibold text-chocolate/70">admin@nanascrumbs.ph</p>
                    <p className="text-[0.65rem] text-chocolate/40">password: nanacrumbs</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("admin@nanascrumbs.ph");
                      setPassword("nanacrumbs");
                    }}
                    className="rounded-full bg-espresso px-3 py-1.5 text-[0.65rem] font-bold text-cream"
                  >
                    Fill
                  </button>
                </div>
                <p className="mt-2 text-[0.62rem] leading-relaxed text-chocolate/40">
                  Demo data lives in this browser only. Connect Firebase so the customer
                  storefront and admin app share live data.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
