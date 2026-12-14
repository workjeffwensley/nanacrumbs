"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, Phone, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { isValidEmail, isValidPhone } from "@/lib/utils";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  const { signUp, user, loading } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(next || (user.role === "admin" ? "/admin" : "/"));
    }
  }, [loading, user, router, next]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) return setError("Please enter your full name.");
    if (!isValidEmail(form.email)) return setError("Please enter a valid email address.");
    if (!isValidPhone(form.phone)) return setError("Please enter a valid mobile number.");
    if (form.password.length < 6) return setError("Use a password with at least 6 characters.");
    if (form.password !== form.confirm) return setError("Those passwords don't match.");
    if (!terms) return setError("Please accept the pickup and privacy policy.");

    setBusy(true);
    try {
      const account = await signUp({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      toast({
        title: `Welcome to the crumb club, ${account.name.split(" ")[0]}!`,
        description: "Your account is ready. Let's get something in the oven.",
      });
      router.replace(next || "/");
    } catch (err: any) {
      setError(err?.message ?? "Unable to create your account.");
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Join the crumb club</p>
      <h1 className="mt-2 font-display text-4xl leading-tight text-espresso">Create your account</h1>
      <p className="mt-2 text-sm text-chocolate/55">
        Save your details, track every order, and be first to hear what&apos;s coming out of the oven.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-4">
        <div>
          <label className="field-label" htmlFor="name">Full name</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
            <input
              id="name"
              required
              value={form.name}
              onChange={set("name")}
              className="field pl-10"
              placeholder="Maria Santos"
              autoComplete="name"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="reg-email">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={set("email")}
                className="field pl-10"
                placeholder="you@email.com"
                autoComplete="email"
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="reg-phone">Mobile</label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
              <input
                id="reg-phone"
                type="tel"
                required
                value={form.phone}
                onChange={set("phone")}
                className="field pl-10"
                placeholder="0917 555 0142"
                autoComplete="tel"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="reg-pass">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/35" />
            <input
              id="reg-pass"
              type={show ? "text" : "password"}
              required
              minLength={6}
              value={form.password}
              onChange={set("password")}
              className="field pl-10 pr-10"
              placeholder="At least 6 characters"
              autoComplete="new-password"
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

        <div>
          <label className="field-label" htmlFor="reg-confirm">Confirm password</label>
          <input
            id="reg-confirm"
            type={show ? "text" : "password"}
            required
            value={form.confirm}
            onChange={set("confirm")}
            className="field"
            placeholder="Type it again"
            autoComplete="new-password"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-chocolate/60">
          <input
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-[#b06f38]"
          />
          <span>
            I agree to the pickup policy and understand that orders are collected at the bakery.
            My details are stored securely to manage my orders.
          </span>
        </label>

        {error && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          {busy ? <Loader2 className="size-4 animate-spin" /> : null}
          {busy ? "Creating your account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-chocolate/55">
        Already have an account?{" "}
        <Link
          href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-bold text-caramel underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
