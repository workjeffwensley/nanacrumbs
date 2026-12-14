"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgePercent,
  CalendarClock,
  CheckCircle2,
  Loader2,
  PauseCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import type { Promo } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, peso } from "@/lib/utils";

const EMPTY: Promo = {
  id: "",
  code: "",
  description: "",
  type: "percent",
  value: 10,
  minSpend: 0,
  active: true,
  expiresAt: "",
  usageLimit: 100,
  usedCount: 0,
};

export default function AdminPromotionsPage() {
  const toast = useToast();
  const [promos, setPromos] = useState<Promo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editor, setEditor] = useState<Promo | null>(null);
  const [busy, setBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setPromos(await data.listPromos());
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(
    () => ({
      total: promos.length,
      active: promos.filter((p) => p.active).length,
      redemptions: promos.reduce((s, p) => s + p.usedCount, 0),
      paused: promos.filter((p) => !p.active).length,
    }),
    [promos],
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editor) return;
    const code = editor.code.trim().toUpperCase().replace(/\s+/g, "");
    if (code.length < 3) return toast({ title: "Promo code is too short", tone: "error" });
    if (editor.value <= 0) return toast({ title: "Set a discount value", tone: "error" });
    if (editor.type === "percent" && editor.value > 100) {
      return toast({ title: "Percentage can't exceed 100%", tone: "error" });
    }
    if (promos.some((p) => p.code.toUpperCase() === code && p.id !== editor.id)) {
      return toast({ title: "That code already exists", tone: "error" });
    }
    setBusy(true);
    try {
      const payload: Promo = {
        ...editor,
        id: editor.id || `promo-${code.toLowerCase()}`,
        code,
        description: editor.description.trim() || (editor.type === "percent" ? `${editor.value}% off` : `${peso(editor.value)} off`),
        value: Number(editor.value),
        minSpend: Number(editor.minSpend) || 0,
        usageLimit: editor.usageLimit ? Number(editor.usageLimit) : undefined,
        usedCount: Number(editor.usedCount) || 0,
        expiresAt: editor.expiresAt || undefined,
      };
      await data.savePromo(payload);
      setPromos((prev) => {
        const exists = prev.some((p) => p.id === payload.id);
        return exists ? prev.map((p) => (p.id === payload.id ? payload : p)) : [...prev, payload];
      });
      setEditor(null);
      toast({ title: editor.id ? `${code} updated` : `${code} created` });
    } catch (err: any) {
      toast({ title: "Couldn't save the promo", description: err?.message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function toggle(promo: Promo) {
    setTogglingId(promo.id);
    try {
      await data.savePromo({ ...promo, active: !promo.active });
      setPromos((prev) => prev.map((p) => (p.id === promo.id ? { ...p, active: !p.active } : p)));
      toast({ title: `${promo.code} ${promo.active ? "paused" : "activated"}`, tone: "info" });
    } catch (err: any) {
      toast({ title: "Couldn't update", description: err?.message, tone: "error" });
    } finally {
      setTogglingId(null);
    }
  }

  async function remove(promo: Promo) {
    if (!window.confirm(`Delete promo ${promo.code}? Customers will no longer be able to use it.`)) return;
    try {
      await data.deletePromo(promo.id);
      setPromos((prev) => prev.filter((p) => p.id !== promo.id));
      toast({ title: `${promo.code} deleted` });
    } catch (err: any) {
      toast({ title: "Couldn't delete", description: err?.message, tone: "error" });
    }
  }

  function isExpired(p: Promo) {
    return Boolean(p.expiresAt && new Date(p.expiresAt + "T23:59:59").getTime() < Date.now());
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Promotions</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Create promo codes, set minimum spends and pause campaigns any time.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
            <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
          </button>
          <button onClick={() => setEditor({ ...EMPTY })} className="btn btn-primary btn-sm">
            <Plus className="size-3.5" /> New promo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Promo codes", value: String(stats.total), icon: Ticket, tone: "bg-crust/15 text-maple" },
          { label: "Active now", value: String(stats.active), icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Redemptions", value: String(stats.redemptions), icon: BadgePercent, tone: "bg-amber-100 text-amber-700" },
          { label: "Paused", value: String(stats.paused), icon: PauseCircle, tone: "bg-stone-100 text-stone-500" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{s.label}</p>
              <span className={cn("grid size-7 place-items-center rounded-lg", s.tone)}>
                <s.icon className="size-3.5" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-espresso">{s.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : promos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-chocolate/20 bg-parchment/30 py-16 text-center">
          <span className="text-4xl">🎟️</span>
          <p className="mt-2 font-display text-xl text-espresso">No promo codes yet</p>
          <p className="text-sm text-chocolate/45">Create one to reward returning customers.</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {promos.map((p) => {
            const expired = isExpired(p);
            const usedUp = p.usageLimit != null && p.usedCount >= p.usageLimit;
            const live = p.active && !expired && !usedUp;
            return (
              <div
                key={p.id}
                className={cn(
                  "relative overflow-hidden rounded-2xl border bg-[#fffdf9] p-4 shadow-sm",
                  live ? "border-chocolate/10" : "border-chocolate/10 opacity-80",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-espresso px-2.5 py-1 font-mono text-xs font-bold tracking-widest text-cream">
                        {p.code}
                      </span>
                      <span
                        className={cn(
                          "chip border",
                          live
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : expired
                              ? "border-rose-200 bg-rose-50 text-rose-700"
                              : usedUp
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-stone-200 bg-stone-100 text-stone-500",
                        )}
                      >
                        {expired ? "Expired" : usedUp ? "Used up" : p.active ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-espresso">{p.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-2xl font-semibold text-caramel">
                      {p.type === "percent" ? `${p.value}%` : peso(p.value)}
                    </p>
                    <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-chocolate/35">
                      off
                    </p>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-parchment/40 p-2.5 text-[0.68rem]">
                  <div>
                    <dt className="text-chocolate/40">Min spend</dt>
                    <dd className="font-bold text-chocolate/70">{p.minSpend ? peso(p.minSpend) : "None"}</dd>
                  </div>
                  <div>
                    <dt className="text-chocolate/40">Usage</dt>
                    <dd className="font-bold text-chocolate/70">
                      {p.usedCount}
                      {p.usageLimit != null ? ` / ${p.usageLimit}` : " / ∞"}
                    </dd>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5 text-chocolate/45">
                    <CalendarClock className="size-3" />
                    {p.expiresAt ? `Expires ${p.expiresAt}` : "No expiry date"}
                  </div>
                </dl>

                <div className="mt-3 flex gap-1.5">
                  <button
                    onClick={() => toggle(p)}
                    disabled={togglingId === p.id}
                    className="btn btn-outline btn-sm flex-1 !py-1.5 !text-[0.7rem]"
                  >
                    {togglingId === p.id ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : p.active ? (
                      <PauseCircle className="size-3" />
                    ) : (
                      <CheckCircle2 className="size-3" />
                    )}
                    {p.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    onClick={() => setEditor(p)}
                    className="grid size-8 place-items-center rounded-full border border-chocolate/10 text-chocolate/50 transition hover:text-espresso"
                    aria-label={`Edit ${p.code}`}
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    onClick={() => remove(p)}
                    className="grid size-8 place-items-center rounded-full border border-chocolate/10 text-chocolate/40 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${p.code}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editor && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-espresso/45 backdrop-blur-sm" onClick={() => setEditor(null)} />
          <form
            onSubmit={save}
            className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#fffdf9] p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl text-espresso">{editor.id ? "Edit promo" : "Create a promo code"}</h2>
                <p className="text-xs text-chocolate/45">Customers enter this at checkout.</p>
              </div>
              <button type="button" onClick={() => setEditor(null)} className="grid size-8 place-items-center rounded-full hover:bg-chocolate/5">
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="field-label" htmlFor="promo-code">Code</label>
                <input
                  id="promo-code"
                  value={editor.code}
                  onChange={(e) => setEditor({ ...editor, code: e.target.value.toUpperCase() })}
                  className="field font-mono uppercase tracking-widest"
                  placeholder="WELCOME10"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="promo-desc">Description</label>
                <input
                  id="promo-desc"
                  value={editor.description}
                  onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                  className="field"
                  placeholder="10% off your first order"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label" htmlFor="promo-type">Discount type</label>
                  <select
                    id="promo-type"
                    value={editor.type}
                    onChange={(e) => setEditor({ ...editor, type: e.target.value as Promo["type"] })}
                    className="field"
                  >
                    <option value="percent">Percentage</option>
                    <option value="amount">Fixed amount</option>
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="promo-value">
                    Value {editor.type === "percent" ? "(%)" : "(₱)"}
                  </label>
                  <input
                    id="promo-value"
                    type="number"
                    min={1}
                    value={editor.value}
                    onChange={(e) => setEditor({ ...editor, value: Number(e.target.value) })}
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="promo-min">Minimum spend (₱)</label>
                  <input
                    id="promo-min"
                    type="number"
                    min={0}
                    value={editor.minSpend}
                    onChange={(e) => setEditor({ ...editor, minSpend: Number(e.target.value) })}
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="promo-limit">Usage limit</label>
                  <input
                    id="promo-limit"
                    type="number"
                    min={1}
                    value={editor.usageLimit ?? ""}
                    onChange={(e) =>
                      setEditor({ ...editor, usageLimit: e.target.value ? Number(e.target.value) : undefined })
                    }
                    className="field"
                    placeholder="Unlimited"
                  />
                </div>
                <div className="col-span-2">
                  <label className="field-label" htmlFor="promo-expiry">Expiry date</label>
                  <input
                    id="promo-expiry"
                    type="date"
                    value={editor.expiresAt ?? ""}
                    onChange={(e) => setEditor({ ...editor, expiresAt: e.target.value })}
                    className="field"
                  />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-chocolate/10 bg-parchment/30 px-3.5 py-3">
                <input
                  type="checkbox"
                  checked={editor.active}
                  onChange={(e) => setEditor({ ...editor, active: e.target.checked })}
                  className="size-4 accent-[#b06f38]"
                />
                <span className="text-xs font-semibold text-chocolate/70">
                  Active — customers can redeem this code
                </span>
              </label>
            </div>

            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setEditor(null)} className="btn btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={busy} className="btn btn-primary flex-1">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {busy ? "Saving…" : "Save promo"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
