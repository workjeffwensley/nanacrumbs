"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Sparkles,
  UserRound,
} from "lucide-react";
import type { Order } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { formatDate, initials, isValidPhone, peso } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function AccountPage() {
  const { user, loading, saveProfile, signOut } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({ name: user.name, phone: user.phone ?? "", address: user.address ?? "" });
    data.listOrders(user.uid).then(setOrders).catch(() => {});
  }, [user]);

  if (loading) {
    return <div className="wrap py-20 text-sm text-chocolate/50">Loading your profile…</div>;
  }

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-md card p-8 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-3xl">👤</span>
          <h1 className="mt-5 font-display text-3xl text-espresso">Your profile</h1>
          <p className="mt-2 text-sm text-chocolate/60">
            Sign in to manage your details and see your order history.
          </p>
          <div className="mt-6 grid gap-2">
            <Link href="/login?next=/account" className="btn btn-primary w-full">Sign in</Link>
            <Link href="/register?next=/account" className="btn btn-outline w-full">Create an account</Link>
          </div>
        </div>
      </div>
    );
  }

  const completed = orders.filter((o) => o.status === "completed").length;
  const spent = orders
    .filter((o) => o.paymentStatus === "verified")
    .reduce((s, o) => s + o.total, 0);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast({ title: "Please enter your name", tone: "error" });
      return;
    }
    if (form.phone && !isValidPhone(form.phone)) {
      toast({ title: "That phone number looks off", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      await saveProfile({ name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() });
      toast({ title: "Profile saved", description: "Your pickup details are up to date." });
    } catch (err: any) {
      toast({ title: "Couldn't save", description: err?.message, tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="wrap py-10 md:py-14">
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.5fr]">
        {/* profile card */}
        <div className="card overflow-hidden">
          <div className="relative bg-espresso px-6 py-8 text-cream">
            <div
              aria-hidden
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=60)",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div className="relative flex items-center gap-4">
              <span className="grid size-16 place-items-center rounded-2xl bg-butter/20 font-display text-2xl font-semibold text-butter backdrop-blur">
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-2xl text-cream">{user.name}</p>
                <p className="truncate text-xs text-cream/60">{user.email}</p>
                <span className="mt-1.5 inline-block rounded-full bg-cream/10 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-butter/80">
                  {user.role === "admin" ? "Bakery admin" : "Crumb club member"}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-chocolate/8 border-b border-chocolate/8">
            {[
              { label: "Orders", value: orders.length },
              { label: "Completed", value: completed },
              { label: "Lifetime", value: peso(spent, { compact: true }) },
            ].map((s) => (
              <div key={s.label} className="px-2 py-4 text-center">
                <p className="font-display text-xl font-semibold text-espresso">{s.value}</p>
                <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{s.label}</p>
              </div>
            ))}
          </div>

          <form onSubmit={onSave} className="space-y-4 p-5">
            <div>
              <label className="field-label" htmlFor="ac-name">Full name</label>
              <input id="ac-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
            </div>
            <div>
              <label className="field-label">Email (sign-in)</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/25" />
                <input value={user.email} readOnly className="field cursor-not-allowed bg-parchment/40 pl-10 text-chocolate/50" />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ac-phone">Mobile number</label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                <input id="ac-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field pl-10" placeholder="0917 555 0142" />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ac-address">Pickup notes / address</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-chocolate/30" />
                <textarea
                  id="ac-address"
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="field resize-none pl-10"
                  placeholder="Anything we should know for pickup"
                />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary w-full">
              {saving && <Loader2 className="size-4 animate-spin" />}
              {saving ? "Saving…" : "Save changes"}
            </button>
          </form>

          <div className="border-t border-chocolate/8 p-4">
            <button
              onClick={async () => {
                setSigningOut(true);
                await signOut();
                router.push("/");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-chocolate/50 transition hover:bg-rose-50 hover:text-rose-700"
            >
              {signingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
              Sign out
            </button>
          </div>
        </div>

        {/* activity */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Your activity</p>
              <h1 className="mt-1 font-display text-3xl text-espresso">Recent orders</h1>
            </div>
            <Link href="/orders" className="text-sm font-bold text-chocolate/60 underline-offset-4 hover:underline">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="card p-8 text-center">
                <span className="text-4xl">🧺</span>
                <p className="mt-3 font-display text-xl text-espresso">No orders yet</p>
                <p className="mt-1 text-sm text-chocolate/50">Your first loaf is waiting.</p>
                <Link href="/products" className="btn btn-primary btn-sm mt-4">Shop the bakery</Link>
              </div>
            ) : (
              orders.slice(0, 4).map((o) => (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-parchment text-lg">🥐</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-espresso">{o.code}</span>
                      <StatusBadge status={o.status} className="!text-[0.55rem]" />
                    </div>
                    <p className="mt-1 truncate text-xs text-chocolate/50">
                      {o.items.map((i) => `${i.qty}× ${i.name}`).join(" · ")}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[0.65rem] text-chocolate/40">
                      <CalendarDays className="size-3" /> {formatDate(o.pickupDate)} · {o.pickupTime}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-espresso">{peso(o.total)}</p>
                    <ArrowRight className="ml-auto mt-1 size-3.5 text-chocolate/30" />
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/custom-requests" className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
              <span className="grid size-10 place-items-center rounded-xl bg-crust/15 text-maple">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-espresso">Custom requests</p>
                <p className="text-[0.7rem] text-chocolate/45">Quotes &amp; replies</p>
              </div>
            </Link>
            <Link href="/cart" className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
              <span className="grid size-10 place-items-center rounded-xl bg-crust/15 text-maple">
                <Package className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-espresso">Your bag</p>
                <p className="text-[0.7rem] text-chocolate/45">Pick up where you left off</p>
              </div>
            </Link>
          </div>

          <div className="rounded-2xl border border-dashed border-crust/40 bg-crust/8 p-4 text-xs leading-relaxed text-chocolate/55">
            <p className="font-bold text-espresso">A little note from Nana</p>
            <p className="mt-1">
              If you need to change a pickup time, just call us at least a day ahead.
              Bread waits better than people do. 🍞
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
