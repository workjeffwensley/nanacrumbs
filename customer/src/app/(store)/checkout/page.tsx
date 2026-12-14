"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Smartphone,
  Building2,
  Tag,
  X,
  UserRound,
} from "lucide-react";
import type { CartItem, Order, PaymentMethod, Product, Promo } from "@/lib/types";
import { PAYMENT_LABELS } from "@/lib/types";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { useToast } from "@/lib/toast";
import { data } from "@/lib/data";
import { SITE } from "@/lib/site";
import { cn, formatDate, isValidEmail, isValidPhone, peso, upcomingPickupDays } from "@/lib/utils";
import { ProductImage } from "@/components/ui/ProductImage";
import { PaymentInstructions } from "@/components/store/PaymentInstructions";
import { ReceiptUploader } from "@/components/store/ReceiptUploader";

const STEPS = [
  { id: 1, label: "Pickup", icon: CalendarDays },
  { id: 2, label: "Details", icon: UserRound },
  { id: 3, label: "Payment", icon: ShieldCheck },
];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  title: string;
  text: string;
  icon: typeof Smartphone;
}[] = [
  { id: "gcash", title: "GCash", text: "Send via GCash and upload your receipt.", icon: Smartphone },
  { id: "bank_transfer", title: "Bank transfer", text: "BPI transfer — upload the confirmation.", icon: Building2 },
  { id: "cash_pickup", title: "Cash on pickup", text: "Reserve now, pay at the counter.", icon: Banknote },
];

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const { items, subtotal, clear, ready } = useCart();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("gcash");
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<Promo | null>(null);
  const [discount, setDiscount] = useState(0);
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const total = Math.max(0, subtotal - discount);

  useEffect(() => {
    data.listProducts().then(setProducts).catch(() => {});
    data
      .getSettings()
      .then((s) => setAcceptingOrders(s.acceptingOrders))
      .catch(() => {})
      .finally(() => setSettingsLoaded(true));
  }, []);

  useEffect(() => {
    if (!user) return;
    setName((prev) => prev || user.name);
    setEmail((prev) => prev || user.email);
    setPhone((prev) => prev || user.phone || "");
  }, [user]);

  const leadDays = useMemo(() => {
    if (!items.length) return 1;
    const days = items.map((i) => products.find((p) => p.id === i.productId)?.leadTimeDays ?? 1);
    return Math.max(1, ...days);
  }, [items, products]);

  const days = useMemo(() => upcomingPickupDays(14, leadDays), [leadDays]);

  useEffect(() => {
    if (days.length && !days.some((d) => d.value === pickupDate)) {
      setPickupDate(days[0].value);
    }
  }, [days, pickupDate]);

  const selectedItems: CartItem[] = items;

  function validateDetails() {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Please enter your full name.";
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (!isValidPhone(phone)) next.phone = "Enter a valid mobile number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function applyPromo() {
    const code = promoInput.trim();
    if (!code) return;
    setPromoBusy(true);
    setPromoError("");
    try {
      const res = await data.validatePromo(code, subtotal);
      setPromo(res.promo);
      setDiscount(res.discount);
      setPromoInput(res.promo.code);
      toast({ title: `${res.promo.code} applied`, description: `You saved ${peso(res.discount)}.` });
    } catch (err: any) {
      setPromo(null);
      setDiscount(0);
      setPromoError(err?.message ?? "That code didn't work.");
    } finally {
      setPromoBusy(false);
    }
  }

  function removePromo() {
    setPromo(null);
    setDiscount(0);
    setPromoInput("");
    setPromoError("");
  }

  async function placeOrder() {
    if (!user) return;
    if (!acceptingOrders) {
      toast({ title: "Ordering is paused", description: "Please check back soon.", tone: "error" });
      return;
    }
    if (!agree) {
      toast({ title: "Please accept the pickup policy", tone: "error" });
      return;
    }
    setSubmitting(true);
    try {
      const order = await data.createOrder(
        {
          customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
          items: selectedItems,
          paymentMethod,
          pickupDate,
          pickupTime,
          notes: notes.trim(),
          promoCode: promo?.code,
          discount,
        },
        user,
      );
      setPlacedOrder(order);
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
      toast({ title: "Order placed", description: `Your order code is ${order.code}.` });
    } catch (err: any) {
      toast({
        title: "We couldn't place your order",
        description: err?.message ?? "Please try again in a moment.",
        tone: "error",
      });
    } finally {
      setSubmitting(false);
    }
  }

  /* ------------------------------------------------------------ gates */
  if (loading || !ready) {
    return (
      <div className="wrap py-20">
        <div className="mx-auto max-w-md space-y-3">
          <div className="h-8 w-2/3 animate-pulse rounded bg-chocolate/10" />
          <div className="h-4 w-full animate-pulse rounded bg-chocolate/5" />
          <div className="h-40 animate-pulse rounded-2xl bg-white/60" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto max-w-md card p-8 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-3xl">🔐</span>
          <h1 className="mt-5 font-display text-3xl text-espresso">Sign in to check out</h1>
          <p className="mt-2 text-sm leading-relaxed text-chocolate/60">
            We keep your orders saved to your account so you can track pickup and
            reorder your favourites. It only takes a moment.
          </p>
          <div className="mt-6 grid gap-2">
            <Link href="/login?next=/checkout" className="btn btn-primary w-full">
              Sign in
            </Link>
            <Link href="/register?next=/checkout" className="btn btn-outline w-full">
              Create an account
            </Link>
          </div>
          <p className="mt-4 text-[0.7rem] text-chocolate/40">
            Your bag is saved on this device.
          </p>
        </div>
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="wrap py-10 md:py-14">
        <div className="mx-auto max-w-3xl">
          <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50/60 p-6 text-center sm:p-10">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-600 text-white shadow-lg">
              <CheckCircle2 className="size-8" />
            </span>
            <h1 className="mt-5 font-display text-3xl text-espresso sm:text-4xl">
              Order reserved!
            </h1>
            <p className="mt-2 text-sm text-chocolate/60">
              Thanks, {placedOrder.customer.name.split(" ")[0]}. Your order code is{" "}
              <strong className="font-mono text-espresso">{placedOrder.code}</strong>.
            </p>
            <div className="mx-auto mt-5 grid max-w-lg gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-2.5 rounded-xl bg-white/70 px-3.5 py-2.5 text-left">
                <CalendarDays className="size-4 shrink-0 text-caramel" />
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Pickup</p>
                  <p className="text-sm font-bold text-espresso">{formatDate(placedOrder.pickupDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-white/70 px-3.5 py-2.5 text-left">
                <Clock className="size-4 shrink-0 text-caramel" />
                <div>
                  <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">Time</p>
                  <p className="text-sm font-bold text-espresso">{placedOrder.pickupTime}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-[1.15fr_1fr]">
            <div className="space-y-4">
              <PaymentInstructions
                method={placedOrder.paymentMethod}
                amount={placedOrder.total}
                code={placedOrder.code}
              />
              {placedOrder.paymentMethod !== "cash_pickup" && (
                <ReceiptUploader order={placedOrder} onUploaded={setPlacedOrder} />
              )}
            </div>

            <aside className="card h-fit p-5">
              <h2 className="font-display text-lg text-espresso">Your order</h2>
              <ul className="mt-3 space-y-3">
                {placedOrder.items.map((i) => (
                  <li key={i.productId} className="flex items-center gap-3">
                    <ProductImage src={i.image} alt={i.name} className="size-11 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-espresso">{i.name}</p>
                      <p className="text-[0.68rem] text-chocolate/45">
                        {i.qty} × {peso(i.price)}
                      </p>
                    </div>
                    <span className="text-xs font-bold tabular">{peso(i.qty * i.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-chocolate/10 pt-3 text-sm">
                <span className="font-semibold text-chocolate/55">Total</span>
                <span className="font-display text-lg font-semibold text-espresso">{peso(placedOrder.total)}</span>
              </div>
              <div className="mt-4 grid gap-2">
                <Link href={`/orders/${placedOrder.id}`} className="btn btn-primary w-full">
                  Track my order <ArrowRight className="size-4" />
                </Link>
                <Link href="/products" className="btn btn-ghost w-full text-sm">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="wrap py-16 text-center">
        <span className="text-5xl">🥐</span>
        <h1 className="mt-3 font-display text-3xl text-espresso">Your bag is empty</h1>
        <p className="mt-1 text-sm text-chocolate/55">Add a few bakes before checking out.</p>
        <Link href="/products" className="btn btn-primary mt-5">
          Browse the bakery
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">Checkout</p>
          <h1 className="mt-1.5 font-display text-4xl text-espresso">Let&apos;s get this baked</h1>
        </div>
        <Link href="/cart" className="text-sm font-semibold text-chocolate/50 hover:text-chocolate">
          ← Back to bag
        </Link>
      </div>

      {settingsLoaded && !acceptingOrders && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800">
          <span className="mt-0.5 inline-block size-2 shrink-0 rounded-full bg-rose-500" />
          <p>
            <span className="font-bold">Ordering is paused right now.</span> Your bag is saved — please
            come back when we reopen to complete this order.
          </p>
        </div>
      )}

      {/* stepper */}
      <ol className="mt-8 flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <li key={s.id} className="flex flex-1 items-center gap-2 sm:gap-3">
              <button
                onClick={() => done && setStep(s.id)}
                disabled={!done && !active}
                className={cn(
                  "flex items-center gap-2 rounded-full px-2 py-1.5 text-left transition sm:px-3",
                  done && "cursor-pointer hover:bg-chocolate/5",
                  !done && !active && "opacity-50",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-full text-xs font-bold transition",
                    active && "bg-espresso text-cream shadow",
                    done && "bg-emerald-600 text-white",
                    !active && !done && "border border-chocolate/20 bg-white/60 text-chocolate/50",
                  )}
                >
                  {done ? <Check className="size-4" /> : s.id}
                </span>
                <span className={cn("text-xs font-bold sm:text-sm", active ? "text-espresso" : "text-chocolate/50")}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && <span className="h-px flex-1 bg-chocolate/12" />}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="card p-5 sm:p-7">
          {/* ------------------------------------------------ step 1 pickup */}
          {step === 1 && (
            <div className="animate-[fade-in_0.3s_ease]">
              <h2 className="font-display text-2xl text-espresso">When would you like to pick up?</h2>
              <p className="mt-1 text-sm text-chocolate/55">
                {leadDays > 1
                  ? `Your bag includes bakes that need ${leadDays} days' notice, so the earliest slot is ${formatDate(days[0]?.value ?? "")}.`
                  : "Choose a day and a pickup window. We'll text you when it's boxed."}
              </p>

              <div className="mt-6">
                <p className="field-label">Pickup date</p>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
                  {days.map((d) => {
                    const active = pickupDate === d.value;
                    return (
                      <button
                        key={d.value}
                        onClick={() => {
                          setPickupDate(d.value);
                          setPickupTime("");
                        }}
                        className={cn(
                          "rounded-xl border px-2 py-2.5 text-center transition",
                          active
                            ? "border-espresso bg-espresso text-cream shadow"
                            : "border-chocolate/12 bg-white/60 text-chocolate/70 hover:border-caramel/50 hover:bg-parchment/50",
                        )}
                      >
                        <span className="block text-[0.62rem] font-bold uppercase tracking-wider opacity-70">
                          {d.label.split(",")[0]}
                        </span>
                        <span className="mt-0.5 block text-sm font-bold">
                          {d.label.split(", ")[1]?.replace(/^[A-Za-z]+ /, "") ?? d.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[0.7rem] text-chocolate/40">
                  Open Tuesday to Sunday. Closed Mondays. Up to 3 weeks ahead.
                </p>
              </div>

              <div className="mt-6">
                <p className="field-label">Pickup time</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SITE.pickupSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setPickupTime(slot)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-sm font-semibold transition",
                        pickupTime === slot
                          ? "border-espresso bg-espresso text-cream shadow"
                          : "border-chocolate/12 bg-white/60 text-chocolate/70 hover:border-caramel/50 hover:bg-parchment/50",
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl bg-parchment/50 p-4">
                <MapPin className="mt-0.5 size-4 shrink-0 text-caramel" />
                <div className="text-xs leading-relaxed text-chocolate/60">
                  <p className="font-bold text-espresso">Pickup at Nana&apos;s Crumbs</p>
                  <p>{SITE.address}</p>
                  <p className="mt-0.5 text-chocolate/40">{SITE.pickupNote}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (!pickupDate || !pickupTime) {
                    toast({ title: "Choose a pickup date and time", tone: "error" });
                    return;
                  }
                  setStep(2);
                }}
                className="btn btn-primary mt-6 w-full sm:w-auto"
              >
                Continue to details <ArrowRight className="size-4" />
              </button>
            </div>
          )}

          {/* ------------------------------------------------ step 2 details */}
          {step === 2 && (
            <div className="animate-[fade-in_0.3s_ease]">
              <h2 className="font-display text-2xl text-espresso">Who&apos;s this order for?</h2>
              <p className="mt-1 text-sm text-chocolate/55">
                We use these details for pickup updates. No marketing spam — promise.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="co-name">Full name</label>
                  <input
                    id="co-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={cn("field", errors.name && "!border-rose-400")}
                    placeholder="Maria Santos"
                    autoComplete="name"
                  />
                  {errors.name && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.name}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-email">Email</label>
                  <input
                    id="co-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn("field", errors.email && "!border-rose-400")}
                    placeholder="you@email.com"
                    autoComplete="email"
                  />
                  {errors.email && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.email}</p>}
                </div>
                <div>
                  <label className="field-label" htmlFor="co-phone">Mobile number</label>
                  <input
                    id="co-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={cn("field", errors.phone && "!border-rose-400")}
                    placeholder="0917 555 0142"
                    autoComplete="tel"
                  />
                  {errors.phone && <p className="mt-1 text-xs font-semibold text-rose-600">{errors.phone}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="co-notes">
                    Notes for Nana <span className="normal-case font-medium text-chocolate/40">(optional)</span>
                  </label>
                  <textarea
                    id="co-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="field resize-none"
                    placeholder="Allergies, a name to write on the cake, how you'd like it sliced…"
                  />
                </div>
              </div>

              <div className="mt-5">
                <p className="field-label">Pickup</p>
                <div className="flex flex-wrap gap-2">
                  <span className="chip border border-chocolate/12 bg-parchment/50 text-chocolate/70">
                    <CalendarDays className="size-3" /> {formatDate(pickupDate)}
                  </span>
                  <span className="chip border border-chocolate/12 bg-parchment/50 text-chocolate/70">
                    <Clock className="size-3" /> {pickupTime}
                  </span>
                  <button onClick={() => setStep(1)} className="text-xs font-bold text-caramel underline-offset-4 hover:underline">
                    Change
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <button onClick={() => setStep(1)} className="btn btn-outline">
                  <ArrowLeft className="size-4" /> Back
                </button>
                <button
                  onClick={() => {
                    if (validateDetails()) setStep(3);
                  }}
                  className="btn btn-primary sm:flex-1"
                >
                  Continue to payment <ArrowRight className="size-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------ step 3 payment */}
          {step === 3 && (
            <div className="animate-[fade-in_0.3s_ease]">
              <h2 className="font-display text-2xl text-espresso">How would you like to pay?</h2>
              <p className="mt-1 text-sm text-chocolate/55">
                Pick a method. For GCash and bank transfer, you&apos;ll upload your receipt after placing the order.
              </p>

              <div className="mt-5 grid gap-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-4 text-left transition",
                        active
                          ? "border-espresso bg-espresso/[0.03] ring-1 ring-espresso"
                          : "border-chocolate/12 bg-white/50 hover:border-caramel/50",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-xl",
                          active ? "bg-espresso text-cream" : "bg-parchment text-maple",
                        )}
                      >
                        <opt.icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-espresso">{opt.title}</span>
                        <span className="mt-0.5 block text-xs text-chocolate/55">{opt.text}</span>
                      </span>
                      <span
                        className={cn(
                          "mt-1 grid size-5 shrink-0 place-items-center rounded-full border",
                          active ? "border-espresso bg-espresso text-cream" : "border-chocolate/25",
                        )}
                      >
                        {active && <Check className="size-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-xl border border-chocolate/12 bg-[#fffdf9] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-espresso">
                  <Tag className="size-3.5 text-caramel" /> Promo code
                </p>
                {promo ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                    <div>
                      <p className="text-xs font-bold text-emerald-900">
                        {promo.code} · −{peso(discount)}
                      </p>
                      <p className="text-[0.65rem] text-emerald-900/60">{promo.description}</p>
                    </div>
                    <button
                      onClick={removePromo}
                      className="grid size-6 shrink-0 place-items-center rounded-full text-emerald-800/60 hover:bg-emerald-100"
                      aria-label="Remove promo code"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mt-2 flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            applyPromo();
                          }
                        }}
                        placeholder="e.g. WELCOME10"
                        className="field !bg-white/70 !py-2 !text-xs uppercase tracking-wider"
                      />
                      <button
                        onClick={applyPromo}
                        disabled={promoBusy || !promoInput.trim()}
                        className="btn btn-outline btn-sm shrink-0"
                      >
                        {promoBusy ? <Loader2 className="size-3.5 animate-spin" /> : "Apply"}
                      </button>
                    </div>
                    {promoError && <p className="mt-1.5 text-[0.68rem] font-semibold text-rose-600">{promoError}</p>}
                  </>
                )}
              </div>

              <div className="mt-5">
                <PaymentInstructions method={paymentMethod} amount={total} compact />
              </div>

              <div className="mt-5 rounded-xl border border-chocolate/10 bg-parchment/40 p-4">
                <p className="text-xs font-bold text-espresso">Order summary</p>
                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-chocolate/55">{selectedItems.reduce((s, i) => s + i.qty, 0)} items · pickup</span>
                  <span className="font-bold text-espresso">{peso(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="mt-1 flex justify-between text-sm text-emerald-700">
                    <span>Discount ({promo?.code})</span>
                    <span className="font-bold">−{peso(discount)}</span>
                  </div>
                )}
                <div className="mt-1.5 flex justify-between border-t border-chocolate/10 pt-1.5 text-sm">
                  <span className="font-bold text-espresso">Total</span>
                  <span className="font-bold text-espresso">{peso(total)}</span>
                </div>
                <p className="mt-1 text-[0.7rem] text-chocolate/45">
                  {formatDate(pickupDate)} at {pickupTime} · {PAYMENT_LABELS[paymentMethod]}
                </p>
              </div>

              <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-chocolate/60">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-[#b06f38]"
                />
                <span>
                  I understand this is a pickup order, and that custom cakes and bakes need the
                  stated notice. I&apos;ll collect my order at the selected time.
                </span>
              </label>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <button onClick={() => setStep(2)} className="btn btn-outline">
                  <ArrowLeft className="size-4" /> Back
                </button>
                <button
                  onClick={placeOrder}
                  disabled={submitting || !agree || !acceptingOrders}
                  className="btn btn-primary sm:flex-1"
                >
                  {submitting ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                  {submitting ? "Placing order…" : `Place order · ${peso(total)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------------- summary */}
        <aside className="card sticky top-24 overflow-hidden">
          <div className="border-b border-chocolate/8 bg-parchment/30 px-5 py-4">
            <h2 className="font-display text-lg text-espresso">In your bag</h2>
            <p className="text-[0.7rem] text-chocolate/45">
              {selectedItems.reduce((s, i) => s + i.qty, 0)} items · pickup only
            </p>
          </div>
          <ul className="max-h-[19rem] space-y-3 overflow-y-auto px-5 py-4">
            {selectedItems.map((i) => (
              <li key={i.productId} className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <ProductImage src={i.image} alt={i.name} className="size-11 rounded-lg" />
                  <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-espresso text-[0.55rem] font-bold text-cream">
                    {i.qty}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-espresso">{i.name}</p>
                  <p className="text-[0.65rem] text-chocolate/45">{peso(i.price)} each</p>
                </div>
                <span className="text-xs font-bold tabular">{peso(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-chocolate/8 px-5 py-4">
            <div className="flex justify-between text-sm text-chocolate/55">
              <span>Subtotal</span>
              <span className="font-semibold text-espresso">{peso(subtotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-sm text-chocolate/55">
              <span>Pickup</span>
              <span className="font-semibold text-emerald-700">Free</span>
            </div>
            {discount > 0 && (
              <div className="mt-1 flex justify-between text-sm text-emerald-700">
                <span>Promo ({promo?.code})</span>
                <span className="font-semibold">−{peso(discount)}</span>
              </div>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-chocolate/10 pt-2.5">
              <span className="text-sm font-bold text-espresso">Total</span>
              <span className="font-display text-2xl font-semibold text-espresso">{peso(total)}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-chocolate/40">
              <ShieldCheck className="size-3.5" /> Secure checkout · no online card details stored
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
