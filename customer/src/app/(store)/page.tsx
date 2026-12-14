"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  Croissant,
  HeartHandshake,
  MapPin,
  Quote,
  Sparkles,
  Star,
  Wheat,
} from "lucide-react";
import { data } from "@/lib/data";
import { PRODUCT_SEED, TESTIMONIALS, CATEGORY_SEED } from "@/lib/seed";
import { peso } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductImage } from "@/components/ui/ProductImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

const MARQUEE = [
  "Country sourdough",
  "Butter croissants",
  "Cinnamon rolls",
  "Celebration cakes",
  "Sea salt cookies",
  "Custom bakes",
];

export default function HomePage() {
  const [products, setProducts] = useState(PRODUCT_SEED);
  const [categories, setCategories] = useState(CATEGORY_SEED);

  // Live catalogue from Firestore, with the seed as instant first paint.
  useEffect(() => {
    let active = true;
    Promise.all([data.listProducts(), data.listCategories()])
      .then(([fetchedProducts, fetchedCategories]) => {
        if (!active) return;
        if (fetchedProducts.length) setProducts(fetchedProducts);
        if (fetchedCategories.length) setCategories(fetchedCategories);
      })
      .catch(() => {
        /* keep the seed */
      });
    return () => {
      active = false;
    };
  }, []);

  const featured = products.filter((p) => p.featured).slice(0, 4);
  const fresh = products.filter((p) => p.available).slice(0, 8);

  return (
    <>
      {/* ---------------------------------------------------------------- hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_10%,#f4dfbe_0%,transparent_55%),radial-gradient(ellipse_at_0%_90%,#f0dcc0_0%,transparent_45%)]"
        />
        <div className="wrap relative grid items-center gap-12 pb-16 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-24 lg:pt-16">
          <div className="animate-[fade-up_0.8s_cubic-bezier(0.22,1,0.36,1)_both]">
            <div className="inline-flex items-center gap-2 rounded-full border border-crust/35 bg-cream/70 py-1.5 pl-1.5 pr-4 text-xs font-semibold text-maple shadow-sm backdrop-blur">
              <span className="grid size-6 place-items-center rounded-full bg-crust/25">
                <Sparkles className="size-3.5" />
              </span>
              This week&apos;s bake is out of the oven
            </div>

            <h1 className="mt-6 text-balance font-display text-[2.9rem] leading-[0.98] tracking-[-0.03em] text-espresso sm:text-[4rem] lg:text-[4.6rem]">
              Baked <em className="relative font-normal italic text-caramel">slowly.</em>
              <br />
              Picked up warm.
            </h1>

            <p className="mt-6 max-w-lg text-pretty text-[1.02rem] leading-relaxed text-chocolate/70">
              A tiny Quezon City bakery making long-fermented sourdough, seventy-two-layer
              pastries and cakes worth clearing the table for. Order online — we&apos;ll have
              it boxed and ready.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/products" className="btn btn-primary group">
                Shop the bakery
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/custom-requests" className="btn btn-outline">
                Request a custom bake
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {["M", "J", "C", "R"].map((c, i) => (
                    <span
                      key={c}
                      className="grid size-8 place-items-center rounded-full border-2 border-cream text-[0.65rem] font-bold text-espresso"
                      style={{ background: ["#e8c9a0", "#d7ae7c", "#e2b98f", "#caa173"][i] }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="text-xs leading-tight">
                  <div className="flex items-center gap-0.5 text-caramel">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-3 fill-current" />
                    ))}
                  </div>
                  <p className="mt-0.5 font-semibold text-chocolate/60">1,200+ happy crumb chasers</p>
                </div>
              </div>
              <div className="hidden h-9 w-px bg-chocolate/15 sm:block" />
              <div className="flex items-center gap-2 text-xs font-semibold text-chocolate/60">
                <MapPin className="size-4 text-caramel" />
                Pickup only · Quezon City
              </div>
            </div>
          </div>

          {/* photo collage */}
          <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
            <div className="relative aspect-[5/6] w-full">
              <div className="absolute right-0 top-0 h-[78%] w-[78%] overflow-hidden rounded-[2.5rem] rounded-tr-[7rem] shadow-[var(--shadow-lift)]">
                <ProductImage
                  src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1100&q=80"
                  alt="Freshly baked sourdough loaves cooling on a rack"
                  className="size-full"
                  priority
                  emoji="🍞"
                />
              </div>
              <div className="absolute bottom-0 left-0 h-[58%] w-[56%] overflow-hidden rounded-[2rem] rounded-bl-[5rem] border-[6px] border-cream shadow-[var(--shadow-lift)]">
                <ProductImage
                  src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80"
                  alt="Golden butter croissants"
                  className="size-full"
                  emoji="🥐"
                />
              </div>

              <div className="absolute -left-2 top-6 animate-[float_8s_ease-in-out_infinite] rounded-2xl border border-chocolate/10 bg-[#fffdf9]/95 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur sm:left-2">
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-caramel">
                  Today&apos;s bake
                </p>
                <p className="mt-0.5 font-display text-base font-semibold text-espresso">Country Sourdough</p>
                <p className="text-[0.7rem] text-chocolate/50">36-hour ferment · {peso(280)}</p>
              </div>

              <div className="absolute bottom-[16%] right-0 flex items-center gap-2 rounded-full bg-espresso px-4 py-2.5 text-cream shadow-[var(--shadow-lift)]">
                <Wheat className="size-4 text-butter" />
                <span className="text-[0.7rem] font-bold uppercase tracking-wider">Baked this morning</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- marquee */}
      <div className="overflow-hidden border-y border-espresso/20 bg-espresso py-3.5 text-cream/85">
        <div className="flex w-max animate-[marquee_34s_linear_infinite] items-center gap-8 whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i} className="flex items-center gap-8 text-sm font-medium">
              <span className="font-display text-base italic tracking-wide">{item}</span>
              <Croissant className="size-3.5 text-butter/60" />
            </span>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------ featured */}
      <section className="wrap py-16 md:py-24">
        <SectionHeading
          eyebrow="Straight from the oven"
          title="The ones people come back for"
          description="Small batches, real butter, and nothing rushed. These are the bakes that tend to sell out before noon."
          action={{ href: "/products", label: "Shop all bakes" }}
        />
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- categories */}
      <section className="bg-parchment/60 py-16 md:py-20">
        <div className="wrap">
          <SectionHeading
            eyebrow="Find your favourite"
            title="Something for every craving"
            description="From a crackling loaf for the week to the cake that has to be perfect."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className={`group relative flex overflow-hidden rounded-[1.5rem] border border-chocolate/10 bg-espresso shadow-[var(--shadow-soft)] ${
                  i === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:min-h-[22rem]" : "min-h-[10.5rem]"
                }`}
              >
                <ProductImage
                  src={cat.image ?? ""}
                  alt={cat.label}
                  className="absolute inset-0 size-full"
                  imgClassName="opacity-70 transition-transform duration-700 group-hover:scale-105"
                  emoji={cat.emoji}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/20 to-transparent" />
                <div className="relative mt-auto flex w-full items-end justify-between gap-3 p-5 text-cream">
                  <div>
                    <span className="text-2xl">{cat.emoji}</span>
                    <h3 className="mt-1.5 font-display text-xl leading-tight">{cat.label}</h3>
                    <p className="mt-1 max-w-[15rem] text-xs leading-snug text-cream/65">{cat.blurb}</p>
                  </div>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream/15 backdrop-blur transition group-hover:bg-cream group-hover:text-espresso">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- story */}
      <section id="story" className="wrap scroll-mt-24 py-16 md:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] rounded-tl-[6rem] shadow-[var(--shadow-lift)]">
              <ProductImage
                src="https://images.unsplash.com/photo-1556217477-d325251ece38?auto=format&fit=crop&w=1100&q=80"
                alt="The Nana's Crumbs kitchen counter"
                className="aspect-[4/5] w-full"
                emoji="👩‍🍳"
              />
            </div>
            <div className="absolute -bottom-6 -right-2 w-52 rotate-2 rounded-2xl border border-chocolate/10 bg-[#fffdf9] p-4 shadow-[var(--shadow-lift)] sm:-right-6">
              <p className="font-display text-lg italic leading-snug text-espresso">
                &ldquo;If it isn&apos;t good enough for Sunday lunch, it doesn&apos;t leave the kitchen.&rdquo;
              </p>
              <p className="mt-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-caramel">
                — Nana Ana, founder
              </p>
            </div>
          </div>

          <div>
            <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">
              <span className="h-px w-6 bg-crust" /> Our little bakery
            </p>
            <h2 className="text-balance font-display text-3xl leading-[1.05] text-espresso sm:text-[2.9rem]">
              It started with one loaf and a very patient family.
            </h2>
            <div className="mt-5 space-y-4 text-[0.97rem] leading-relaxed text-chocolate/65">
              <p>
                Nana Ana baked her first country sourdough in a rented oven in 2021, mostly to
                stop her grandchildren from buying supermarket bread. The loaf got passed around
                the neighbourhood. Then the orders started.
              </p>
              <p>
                Today we still bake the same way: long ferments, cultured butter, and a small
                enough batch that every loaf gets looked at twice. No shortcuts, no mystery
                ingredients — just flour, water, salt, butter, sugar and time.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { value: "36h", label: "Sourdough ferment" },
                { value: "72", label: "Croissant layers" },
                { value: "100%", label: "Made in-house" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-chocolate/10 bg-[#fffdf9] px-3 py-4 text-center shadow-sm"
                >
                  <p className="font-display text-2xl font-semibold text-caramel">{s.value}</p>
                  <p className="mt-0.5 text-[0.65rem] font-semibold uppercase leading-tight tracking-wider text-chocolate/50">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-primary">
                Taste the difference <ArrowRight className="size-4" />
              </Link>
              <Link href="/custom-requests" className="btn btn-ghost">
                Talk to us about a custom order
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- how it works */}
      <section className="bg-espresso py-16 text-cream md:py-20">
        <div className="wrap">
          <div className="max-w-2xl">
            <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-butter/80">
              <span className="h-px w-6 bg-butter/60" /> How it works
            </p>
            <h2 className="text-balance font-display text-3xl leading-[1.05] text-cream sm:text-[2.75rem]">
              Order in minutes. Pick up warm.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/55">
              Everything is baked to order in small batches. Here&apos;s the whole process, start to crumb.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: CalendarDays,
                step: "01",
                title: "Choose your bake & pickup day",
                text: "Browse the menu, pick a pickup date and time slot that suits you. Cakes need 2–3 days' notice.",
              },
              {
                icon: HeartHandshake,
                step: "02",
                title: "Pay your way",
                text: "GCash, bank transfer, or cash on pickup. Upload your receipt and we'll verify it before baking.",
              },
              {
                icon: BadgeCheck,
                step: "03",
                title: "Track it to the counter",
                text: "Follow your order from confirmed to 'in the oven' to ready. We'll have it boxed and waiting.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="relative rounded-[1.5rem] border border-cream/10 bg-cream/[0.04] p-6 transition hover:border-butter/30 hover:bg-cream/[0.07]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-xl bg-butter/15 text-butter">
                    <s.icon className="size-5" />
                  </span>
                  <span className="font-display text-2xl text-cream/20">{s.step}</span>
                </div>
                <h3 className="mt-5 font-display text-xl text-cream">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/55">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- custom requests */}
      <section className="wrap py-16 md:py-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-crust/30 bg-[linear-gradient(115deg,#f6e8d2_0%,#f1d9b7_55%,#e8c79b_100%)] px-6 py-10 sm:px-12 sm:py-14">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-72 rounded-full border-[28px] border-white/20"
          />
          <div
            aria-hidden
            className="absolute -bottom-24 right-24 size-64 rounded-full bg-white/15 blur-2xl"
          />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <span className="chip border border-maple/20 bg-cream/60 text-maple">
                <Sparkles className="size-3" /> Custom &amp; celebration bakes
              </span>
              <h2 className="mt-4 max-w-xl text-balance font-display text-3xl leading-[1.06] text-espresso sm:text-[2.7rem]">
                Got a birthday, a baptism, or a very specific craving?
              </h2>
              <p className="mt-3 max-w-lg text-[0.97rem] leading-relaxed text-chocolate/70">
                Tell us what you have in mind — cake flavours, tray sizes, wedding favours, a
                bread you can&apos;t find anywhere. We&apos;ll reply with a quote within a day.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/custom-requests" className="btn btn-primary">
                  Start a custom request <ArrowRight className="size-4" />
                </Link>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="btn btn-outline">
                  Call {SITE.phone}
                </a>
              </div>
            </div>
            <div className="hidden justify-self-end md:block">
              <div className="relative grid size-56 place-items-center rounded-full border border-white/50 bg-cream/40">
                <span className="animate-[float_7s_ease-in-out_infinite] text-[6rem]">🎂</span>
                <span className="absolute -left-2 top-6 rotate-[-8deg] rounded-xl bg-[#fffdf9] px-3 py-2 text-[0.65rem] font-bold uppercase tracking-wider text-caramel shadow-lg">
                  Made to order
                </span>
                <span className="absolute -right-1 bottom-8 rotate-[6deg] rounded-xl bg-espresso px-3 py-2 text-[0.65rem] font-bold uppercase tracking-wider text-cream shadow-lg">
                  Quote in 24h
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- testimonials */}
      <section className="wrap pb-16 md:pb-24">
        <SectionHeading
          eyebrow="Crumbs of praise"
          title="Kind words from the neighbourhood"
          align="center"
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-[1.5rem] border border-chocolate/10 bg-[#fffdf9] p-6 shadow-[var(--shadow-soft)]"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <Quote className="size-6 text-crust/50" />
              <blockquote className="mt-4 flex-1 text-pretty font-display text-[1.05rem] leading-relaxed text-chocolate/80">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-chocolate/8 pt-4">
                <span className="grid size-9 place-items-center rounded-full bg-crust/20 text-xs font-bold text-maple">
                  {t.name.slice(0, 1)}
                </span>
                <div>
                  <p className="text-sm font-bold text-espresso">{t.name}</p>
                  <p className="text-[0.7rem] text-chocolate/45">{t.detail}</p>
                </div>
                <div className="ml-auto flex text-caramel">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="size-3 fill-current" />
                  ))}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------------- fresh */}
      <section className="border-t border-chocolate/10 bg-parchment/50 py-16 md:py-20">
        <div className="wrap">
          <SectionHeading
            eyebrow="Also on the counter"
            title="More to fill the bread box"
            action={{ href: "/products", label: "See the full menu" }}
          />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {fresh.slice(0, 4).map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- visit */}
      <section className="wrap py-16 md:py-24">
        <div className="grid items-center gap-10 rounded-[2rem] border border-chocolate/10 bg-[#fffdf9] p-8 shadow-[var(--shadow-soft)] md:grid-cols-[1fr_1fr] md:p-12">
          <div>
            <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">
              <MapPin className="size-3.5" /> Come say hello
            </p>
            <h2 className="text-balance font-display text-3xl leading-tight text-espresso sm:text-4xl">
              The bakery door is open Tue–Sun
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-chocolate/60">
              {SITE.address}. We&apos;re a two-minute walk from the Mariana covered court —
              follow the smell of butter.
            </p>
            <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-parchment/60 p-3">
                <dt className="text-[0.65rem] font-bold uppercase tracking-wider text-chocolate/45">Hours</dt>
                <dd className="mt-1 font-semibold text-espresso">Tue–Sun · 9am–6pm</dd>
              </div>
              <div className="rounded-xl bg-parchment/60 p-3">
                <dt className="text-[0.65rem] font-bold uppercase tracking-wider text-chocolate/45">Pickup</dt>
                <dd className="mt-1 font-semibold text-espresso">Pre-orders only on Mon</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="btn btn-primary">
                Order for pickup
              </Link>
              <Link href="/register" className="btn btn-outline">
                Create an account
              </Link>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[1.5rem]">
            <ProductImage
              src="https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=1000&q=80"
              alt="Pastries in the Nana's Crumbs display case"
              className="aspect-[4/3] w-full"
              emoji="🧁"
            />
            <div className="absolute bottom-3 left-3 rounded-xl bg-cream/90 px-3.5 py-2 text-xs font-semibold text-espresso shadow backdrop-blur">
              Warm from the oven by 9am
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
