"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const { signIn, user, loading, demo } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(next || (user.role === "admin" ? "/admin" : "/"));
    }
  }, [loading, user, router, next]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const account = await signIn(email, password);
      toast({ title: `Welcome back, ${account.name.split(" ")[0]}` });
      router.replace(next || (account.role === "admin" ? "/admin" : "/"));
    } catch (err: any) {
      setError(err?.message ?? "Unable to sign in.");
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Welcome back</p>
      <h1 className="mt-2 font-display text-4xl leading-tight text-espresso">Sign in to your account</h1>
      <p className="mt-2 text-sm text-chocolate/55">
        Track orders, reorder favourites and manage your pickup details.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <div>
          <label className="field-label" htmlFor="email">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field pl-10"
              placeholder="you@email.com"
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="field-label" htmlFor="password">Password</label>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
            <input
              id="password"
              type={show ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field pl-10 pr-10"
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
          {busy ? <Loader2 className="size-4 animate-spin" /> : null}
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      {demo && (
        <div className="mt-5 rounded-xl border border-dashed border-crust/40 bg-crust/8 p-3.5">
          <p className="text-[0.65rem] font-bold uppercase tracking-wider text-maple">
            Demo mode · try an account
          </p>
          <div className="mt-2 grid gap-1.5">
            <button
              type="button"
              onClick={() => {
                setEmail("maria@example.com");
                setPassword("nanacrumbs");
              }}
              className="flex items-center justify-between rounded-lg bg-white/70 px-2.5 py-1.5 text-left text-[0.72rem] transition hover:bg-white"
            >
              <span className="font-semibold text-chocolate/70">Customer</span>
              <span className="font-mono text-chocolate/50">maria@example.com</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("admin@nanascrumbs.ph");
                setPassword("nanacrumbs");
              }}
              className="flex items-center justify-between rounded-lg bg-white/70 px-2.5 py-1.5 text-left text-[0.72rem] transition hover:bg-white"
            >
              <span className="font-semibold text-chocolate/70">Admin</span>
              <span className="font-mono text-chocolate/50">admin@nanascrumbs.ph</span>
            </button>
            <p className="mt-1 text-[0.65rem] text-chocolate/40">
              Both use the password <strong>nanacrumbs</strong>. Tap a row to fill the form.
            </p>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-chocolate/55">
        New here?{" "}
        <Link
          href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-caramel underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
