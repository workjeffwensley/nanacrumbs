"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Building2,
  Check,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Store,
  ToggleLeft,
  ToggleRight,
  TriangleAlert,
  Users,
} from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { data, demoMode } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export default function AdminSettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setSettings(await data.getSettings());
      setDirty(false);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function set<K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
    setDirty(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    if (settings.bakeryName.trim().length < 2) {
      toast({ title: "Give the bakery a name", tone: "error" });
      return;
    }
    setSaving(true);
    try {
      await data.saveSettings(settings);
      setDirty(false);
      toast({ title: "Settings saved" });
    } catch (err: any) {
      toast({ title: "Couldn't save settings", description: err?.message, tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  if (loading || !settings) {
    return (
      <div className="space-y-4">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-white/60" />
        <div className="h-96 animate-pulse rounded-2xl bg-white/60" />
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Settings</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Bakery details, pickup capacity and storefront availability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <span className="chip border border-amber-200 bg-amber-50 text-amber-700">Unsaved changes</span>
          )}
          <button type="button" onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className="size-3.5" /> Reset
          </button>
          <button type="submit" disabled={saving || !dirty} className="btn btn-primary btn-sm">
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-crust/15 text-maple">
              <Store className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-lg text-espresso">Bakery details</h2>
              <p className="text-[0.68rem] text-chocolate/45">Shown on receipts, emails and the storefront.</p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="field-label" htmlFor="set-name">Bakery name</label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                <input id="set-name" value={settings.bakeryName} onChange={(e) => set("bakeryName", e.target.value)} className="field pl-10" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="set-phone">Phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                  <input id="set-phone" value={settings.phone} onChange={(e) => set("phone", e.target.value)} className="field pl-10" />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="set-email">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                  <input id="set-email" type="email" value={settings.email} onChange={(e) => set("email", e.target.value)} className="field pl-10" />
                </div>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="set-address">Pickup address</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                <input id="set-address" value={settings.address} onChange={(e) => set("address", e.target.value)} className="field pl-10" />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="set-announcement">Storefront announcement</label>
              <textarea
                id="set-announcement"
                rows={2}
                value={settings.announcement}
                onChange={(e) => set("announcement", e.target.value)}
                className="field resize-none"
                placeholder="Fresh bakes Tue–Sun · Closed Mondays"
              />
              <p className="mt-1 text-[0.62rem] text-chocolate/40">Appears in the storefront header banner.</p>
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                <Users className="size-4" />
              </span>
              <div>
                <h2 className="font-display text-lg text-espresso">Pickup &amp; ordering</h2>
                <p className="text-[0.68rem] text-chocolate/45">Controls capacity and what customers can order.</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="set-slot">Max orders per slot</label>
                  <input
                    id="set-slot"
                    type="number"
                    min={1}
                    max={50}
                    value={settings.maxPerSlot}
                    onChange={(e) => set("maxPerSlot", Number(e.target.value) || 1)}
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="set-lead">Cake lead time (days)</label>
                  <div className="relative">
                    <Clock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-chocolate/30" />
                    <input
                      id="set-lead"
                      type="number"
                      min={0}
                      max={30}
                      value={settings.cakeLeadTimeDays}
                      onChange={(e) => set("cakeLeadTimeDays", Number(e.target.value) || 0)}
                      className="field pl-10"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => set("acceptingOrders", !settings.acceptingOrders)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition",
                  settings.acceptingOrders
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-rose-200 bg-rose-50",
                )}
              >
                <div>
                  <p className={cn("text-sm font-bold", settings.acceptingOrders ? "text-emerald-900" : "text-rose-900")}>
                    {settings.acceptingOrders ? "Accepting orders" : "Orders paused"}
                  </p>
                  <p className={cn("text-[0.65rem]", settings.acceptingOrders ? "text-emerald-900/60" : "text-rose-900/60")}>
                    {settings.acceptingOrders
                      ? "Customers can check out as usual."
                      : "The storefront shows a paused banner and checkout is blocked."}
                  </p>
                </div>
                {settings.acceptingOrders ? (
                  <ToggleRight className="size-8 shrink-0 text-emerald-600" />
                ) : (
                  <ToggleLeft className="size-8 shrink-0 text-rose-500" />
                )}
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <BellRing className="size-4" />
              </span>
              <div>
                <h2 className="font-display text-lg text-espresso">Data connection</h2>
                <p className="text-[0.68rem] text-chocolate/45">Where the apps read and write data.</p>
              </div>
            </div>
            <div
              className={cn(
                "mt-4 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed",
                demoMode ? "border-amber-200 bg-amber-50 text-amber-900/80" : "border-emerald-200 bg-emerald-50 text-emerald-900/80",
              )}
            >
              {demoMode ? <TriangleAlert className="mt-0.5 size-4 shrink-0" /> : <Check className="mt-0.5 size-4 shrink-0" />}
              <div>
                <p className="font-bold">{demoMode ? "Demo mode — browser-local data" : "Connected to Firebase"}</p>
                <p className="mt-0.5">
                  {demoMode
                    ? "Products, orders and settings live in this browser only. Add your Firebase environment variables to both apps to share live data between the storefront and this back office."
                    : "The storefront and back office share the same Firestore project. Changes here appear for customers immediately."}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving || !dirty} className="btn btn-primary">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
