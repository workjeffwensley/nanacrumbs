"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CakeSlice,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Send,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import type { CustomRequest, RequestStatus } from "@/lib/types";
import { REQUEST_STATUS_META } from "@/lib/types";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, formatDate, peso, timeAgo } from "@/lib/utils";

const FILTERS: { id: RequestStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "quoted", label: "Quoted" },
  { id: "accepted", label: "Accepted" },
  { id: "fulfilled", label: "Fulfilled" },
  { id: "declined", label: "Declined" },
];

export default function AdminRequestsPage() {
  const toast = useToast();
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<RequestStatus | "all">("all");
  const [selected, setSelected] = useState<CustomRequest | null>(null);
  const [quote, setQuote] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setRequests(await data.listRequests());
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of requests) map.set(r.status, (map.get(r.status) ?? 0) + 1);
    return map;
  }, [requests]);

  const filtered = useMemo(
    () => (filter === "all" ? requests : requests.filter((r) => r.status === filter)),
    [requests, filter],
  );

  function open(req: CustomRequest) {
    setSelected(req);
    setQuote(req.quote ? String(req.quote) : "");
    setReply(req.reply ?? "");
  }

  async function update(status: RequestStatus, extra: Partial<CustomRequest> = {}) {
    if (!selected) return;
    setBusy(true);
    try {
      const patch: Partial<CustomRequest> = { status, ...extra };
      await data.updateRequest(selected.id, patch);
      const next = { ...selected, ...patch, updatedAt: Date.now() };
      setRequests((prev) => prev.map((r) => (r.id === selected.id ? next : r)));
      setSelected(next);
      toast({ title: `Request moved to ${REQUEST_STATUS_META[status].label.toLowerCase()}` });
    } catch (err: any) {
      toast({ title: "Couldn't update request", description: err?.message, tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function sendQuote() {
    if (!selected) return;
    const amount = Number(quote);
    if (!amount || amount <= 0) {
      toast({ title: "Enter a quote amount", tone: "error" });
      return;
    }
    await update("quoted", { quote: amount, reply: reply.trim() || undefined });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-espresso">Custom requests</h1>
          <p className="mt-0.5 text-sm text-chocolate/50">
            Quote bespoke cakes and bakes, then track them through to pickup.
          </p>
        </div>
        <button onClick={load} className="btn btn-outline btn-sm bg-white/60">
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
              filter === f.id
                ? "border-espresso bg-espresso text-cream"
                : "border-chocolate/12 bg-[#fffdf9] text-chocolate/50 hover:border-chocolate/30",
            )}
          >
            {f.label}
            {f.id !== "all" && (
              <span className={cn("ml-1.5", filter === f.id ? "text-cream/60" : "text-chocolate/30")}>
                {counts.get(f.id) ?? 0}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/60" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-chocolate/20 bg-parchment/30 py-16 text-center">
          <span className="text-4xl">🎂</span>
          <p className="mt-2 font-display text-xl text-espresso">No requests in this view</p>
          <p className="text-sm text-chocolate/45">New custom requests will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((r) => {
            const meta = REQUEST_STATUS_META[r.status];
            return (
              <button
                key={r.id}
                onClick={() => open(r)}
                className="flex w-full flex-col gap-2 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 text-left shadow-sm transition hover:border-chocolate/25 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn("chip border", meta.tone)}>{meta.label}</span>
                    {r.quote != null && (
                      <span className="chip border border-emerald-200 bg-emerald-50 text-emerald-700">
                        <Wallet className="size-3" /> {peso(r.quote)}
                      </span>
                    )}
                    <span className="text-[0.62rem] text-chocolate/35">{timeAgo(r.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 font-display text-lg leading-tight text-espresso">{r.item}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-chocolate/50">
                    {r.name} · {r.occasion} · {r.servings} servings
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[0.68rem] text-chocolate/50">
                  <span className="flex items-center gap-1.5">
                    <CalendarClock className="size-3.5 text-chocolate/30" /> {formatDate(r.neededBy)}
                  </span>
                  <ChevronRight className="size-4 text-chocolate/25" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-espresso/45 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#fffdf9] shadow-2xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-chocolate/8 bg-[#fffdf9]/95 px-5 py-4 backdrop-blur">
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn("chip border", REQUEST_STATUS_META[selected.status].tone)}>
                    {REQUEST_STATUS_META[selected.status].label}
                  </span>
                  <span className="text-[0.62rem] text-chocolate/35">{timeAgo(selected.createdAt)}</span>
                </div>
                <h2 className="mt-1.5 font-display text-xl text-espresso">{selected.item}</h2>
                <p className="text-xs text-chocolate/45">
                  {selected.name} · needed by {formatDate(selected.neededBy)}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="grid size-8 place-items-center rounded-full hover:bg-chocolate/5">
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { label: "Occasion", value: selected.occasion || "—" },
                  { label: "Servings", value: selected.servings || "—" },
                  { label: "Budget", value: selected.budget || "—" },
                ].map((x) => (
                  <div key={x.label} className="rounded-xl bg-parchment/40 p-3">
                    <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{x.label}</p>
                    <p className="mt-0.5 text-sm font-semibold text-espresso">{x.value}</p>
                  </div>
                ))}
              </div>

              {selected.details && (
                <div className="rounded-xl border border-chocolate/10 p-3.5">
                  <p className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-wider text-chocolate/40">
                    <CakeSlice className="size-3" /> Request details
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-chocolate/65">
                    {selected.details}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 rounded-xl border border-chocolate/10 p-3.5 text-xs">
                <a href={`mailto:${selected.email}`} className="flex items-center gap-1.5 font-semibold text-caramel hover:underline">
                  <Mail className="size-3.5" /> {selected.email}
                </a>
                <a href={`tel:${selected.phone}`} className="flex items-center gap-1.5 font-semibold text-caramel hover:underline">
                  <Phone className="size-3.5" /> {selected.phone}
                </a>
              </div>

              <div className="rounded-2xl border border-chocolate/10 bg-parchment/25 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-espresso">
                  <Sparkles className="size-3.5 text-caramel" /> Send a quote
                </p>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-[8rem_1fr]">
                  <div>
                    <label className="field-label" htmlFor="req-quote">Quote (₱)</label>
                    <input
                      id="req-quote"
                      type="number"
                      min={0}
                      value={quote}
                      onChange={(e) => setQuote(e.target.value)}
                      className="field !bg-white"
                      placeholder="1800"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="req-reply">Message to customer</label>
                    <input
                      id="req-reply"
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      className="field !bg-white"
                      placeholder="Includes delivery to QC, ready Saturday…"
                    />
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button onClick={sendQuote} disabled={busy} className="btn btn-primary btn-sm">
                    {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                    Send quote
                  </button>
                  <button
                    onClick={() => update("accepted", { quote: Number(quote) || selected.quote, reply: reply.trim() || undefined })}
                    disabled={busy}
                    className="btn btn-outline btn-sm bg-white"
                  >
                    <CheckCircle2 className="size-3.5" /> Mark accepted
                  </button>
                  <button
                    onClick={() => update("fulfilled", { quote: Number(quote) || selected.quote, reply: reply.trim() || undefined })}
                    disabled={busy}
                    className="btn btn-outline btn-sm bg-white"
                  >
                    <CheckCircle2 className="size-3.5" /> Fulfilled
                  </button>
                  <button
                    onClick={() => update("declined", { reply: reply.trim() || undefined })}
                    disabled={busy}
                    className="btn btn-outline btn-sm bg-white !text-rose-600"
                  >
                    Decline
                  </button>
                </div>
              </div>

              {selected.reply && (
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5">
                  <p className="text-[0.65rem] font-bold uppercase tracking-wider text-sky-700">Reply sent</p>
                  <p className="mt-1 text-sm text-sky-900/80">{selected.reply}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
