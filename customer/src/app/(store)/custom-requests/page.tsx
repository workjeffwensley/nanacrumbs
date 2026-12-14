"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CakeSlice,
  CalendarDays,
  CheckCircle2,
  Loader2,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import type { CustomRequest } from "@/lib/types";
import { REQUEST_STATUS_META } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { data } from "@/lib/data";
import { useToast } from "@/lib/toast";
import { cn, formatDate, isValidEmail, isValidPhone, peso, toDateInputValue } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";

const OCCASIONS = ["Birthday", "Wedding", "Baptism", "Anniversary", "Corporate order", "Just because", "Other"];

export default function CustomRequestsPage() {
  const { user, loading } = useAuth();
  const toast = useToast();
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    item: "",
    occasion: "Birthday",
    servings: "",
    neededBy: "",
    budget: "",
    details: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      name: f.name || user.name,
      email: f.email || user.email,
      phone: f.phone || user.phone || "",
    }));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    data.listRequests(user.uid).then(setRequests).catch(() => {});
  }, [user]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const minDate = toDateInputValue(new Date(Date.now() + 86400000));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!user) return;
    if (form.item.trim().length < 3) return setError("Tell us what you'd like us to make.");
    if (!isValidEmail(form.email)) return setError("Please enter a valid email address.");
    if (!isValidPhone(form.phone)) return setError("Please enter a valid mobile number.");
    if (!form.neededBy) return setError("When do you need it by?");
    if (form.details.trim().length < 15) return setError("A few more details would help us quote accurately.");

    setBusy(true);
    try {
      const created = await data.createRequest({
        userId: user.uid,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        item: form.item.trim(),
        occasion: form.occasion,
        servings: form.servings.trim(),
        neededBy: form.neededBy,
        budget: form.budget.trim(),
        details: form.details.trim(),
      });
      setRequests((prev) => [created, ...prev]);
      setForm((f) => ({ ...f, item: "", servings: "", neededBy: "", budget: "", details: "" }));
      toast({
        title: "Request sent to Nana",
        description: "We'll reply with a quote within one bakery day. Check your email and this page.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(err?.message ?? "Couldn't send your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap py-10 md:py-14">
      <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">
            <span className="h-px w-6 bg-crust" /> Made just for you
          </p>
          <h1 className="text-balance font-display text-4xl leading-[1.02] text-espresso sm:text-[3.4rem]">
            Your idea, our oven.
          </h1>
          <p className="mt-4 max-w-lg text-pretty text-[1rem] leading-relaxed text-chocolate/65">
            A cake with a specific flavour, a tray of ensaymada for a baptism, mini
            sourdough favours for a wedding — tell us the shape of it and we&apos;ll tell
            you what&apos;s possible.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Cakes & trays", "Wedding favours", "Dietary versions", "Large orders"].map((t) => (
              <span key={t} className="chip border border-chocolate/12 bg-parchment/60 text-chocolate/60">
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative hidden overflow-hidden rounded-[1.8rem] shadow-[var(--shadow-lift)] lg:block">
          <ProductImage
            src="https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=900&q=80"
            alt="A decorated celebration cake"
            className="aspect-[4/3] w-full"
            emoji="🎂"
          />
          <div className="absolute bottom-3 left-3 rounded-xl bg-cream/90 px-3 py-2 text-xs font-bold text-espresso shadow backdrop-blur">
            Quotes back within 1 bakery day
          </div>
        </div>
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.45fr_1fr]">
        {/* form */}
        <div className="card p-5 sm:p-7">
          {!loading && !user ? (
            <div className="py-8 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-3xl">🎂</span>
              <h2 className="mt-4 font-display text-2xl text-espresso">Sign in to send a request</h2>
              <p className="mx-auto mt-1.5 max-w-sm text-sm text-chocolate/55">
                We keep quotes and replies in your account so you can find them later.
              </p>
              <div className="mx-auto mt-5 grid max-w-xs gap-2">
                <Link href="/login?next=/custom-requests" className="btn btn-primary w-full">Sign in</Link>
                <Link href="/register?next=/custom-requests" className="btn btn-outline w-full">Create an account</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-xl bg-crust/15 text-maple">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl text-espresso">Tell us what you&apos;re dreaming of</h2>
                  <p className="text-xs text-chocolate/45">No commitment — this just starts the conversation.</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="cr-item">What should we make?</label>
                  <input
                    id="cr-item"
                    value={form.item}
                    onChange={set("item")}
                    className="field"
                    placeholder="e.g. Ube cake with macapuno filling, 8 inch"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="cr-occasion">Occasion</label>
                  <select id="cr-occasion" value={form.occasion} onChange={set("occasion")} className="field">
                    {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label" htmlFor="cr-servings">Quantity / servings</label>
                  <input
                    id="cr-servings"
                    value={form.servings}
                    onChange={set("servings")}
                    className="field"
                    placeholder="e.g. 20 slices or 24 pieces"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="cr-date">Needed by</label>
                  <input
                    id="cr-date"
                    type="date"
                    min={minDate}
                    value={form.neededBy}
                    onChange={set("neededBy")}
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="cr-budget">Budget (₱, optional)</label>
                  <input
                    id="cr-budget"
                    type="number"
                    min={0}
                    value={form.budget}
                    onChange={set("budget")}
                    className="field"
                    placeholder="e.g. 2500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="cr-details">The details</label>
                  <textarea
                    id="cr-details"
                    rows={4}
                    value={form.details}
                    onChange={set("details")}
                    className="field resize-none"
                    placeholder="Flavours, colours, dietary needs, design inspo, pickup or delivery…"
                  />
                </div>

                <div className="sm:col-span-2 mt-1 rounded-xl bg-parchment/40 px-4 py-3 text-[0.7rem] leading-relaxed text-chocolate/50">
                  We&apos;ll reply to <strong className="text-chocolate/70">{form.email || "your email"}</strong> with a
                  quote and a pickup date. Custom orders usually need 3–7 days&apos; notice.
                </div>
              </div>

              {error && (
                <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <button type="submit" disabled={busy || loading} className="btn btn-primary mt-5 w-full">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <CakeSlice className="size-4" />}
                {busy ? "Sending your request…" : "Send my request"}
              </button>
            </form>
          )}
        </div>

        {/* history + info */}
        <div className="space-y-5">
          <div className="card p-5">
            <h2 className="font-display text-xl text-espresso">How custom orders work</h2>
            <ol className="mt-3 space-y-3">
              {[
                "You send the idea and the date you need it.",
                "We reply with a quote, a pickup slot and any questions.",
                "You confirm, we bake, you collect it at the counter.",
              ].map((t, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-snug text-chocolate/60">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-crust/20 text-[0.6rem] font-bold text-maple">
                    {i + 1}
                  </span>
                  {t}
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-parchment/40 p-3 text-[0.7rem] leading-relaxed text-chocolate/50">
              <MessageSquareQuote className="mt-0.5 size-3.5 shrink-0 text-caramel" />
              Minimum order ₱800 for custom bakes. Wedding and large event orders — please
              give us at least two weeks.
            </p>
          </div>

          {user && requests.length > 0 && (
            <div className="card overflow-hidden">
              <div className="border-b border-chocolate/8 px-5 py-4">
                <h2 className="font-display text-xl text-espresso">Your requests</h2>
                <p className="text-xs text-chocolate/45">Quotes and replies land here.</p>
              </div>
              <ul className="divide-y divide-chocolate/8">
                {requests.map((r) => {
                  const meta = REQUEST_STATUS_META[r.status];
                  return (
                    <li key={r.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-espresso">{r.item}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[0.68rem] text-chocolate/45">
                            <CalendarDays className="size-3" /> Needed {formatDate(r.neededBy)} · {r.occasion}
                          </p>
                        </div>
                        <span className={cn("chip border", meta.tone)}>{meta.label}</span>
                      </div>
                      {r.status === "quoted" && r.quote != null && (
                        <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                          <p className="text-xs font-bold text-emerald-900">
                            Quote: {peso(r.quote)}
                          </p>
                          {r.reply && <p className="mt-1 text-[0.7rem] leading-relaxed text-emerald-900/70">{r.reply}</p>}
                          <p className="mt-1.5 text-[0.65rem] text-emerald-900/50">
                            Reply to our email to accept and arrange payment.
                          </p>
                        </div>
                      )}
                      {r.reply && r.status !== "quoted" && (
                        <p className="mt-2 rounded-lg bg-parchment/50 px-3 py-2 text-[0.7rem] leading-relaxed text-chocolate/60">
                          {r.reply}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-dashed border-crust/40 bg-crust/8 p-4 text-center">
            <CheckCircle2 className="mx-auto size-5 text-maple" />
            <p className="mt-1.5 text-sm font-bold text-espresso">Not sure if we can do it?</p>
            <p className="mt-0.5 text-xs text-chocolate/55">Ask anyway. Worst case, we&apos;ll point you to someone wonderful.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
