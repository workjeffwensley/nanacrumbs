import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, Wheat } from "lucide-react";
import { SITE } from "@/lib/site";
import { demoMode } from "@/lib/data";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-chocolate/10 bg-espresso text-cream/75">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-cream/10 text-butter">
              <Wheat className="size-5" />
            </span>
            <div>
              <p className="font-display text-xl text-cream">Nana&apos;s Crumbs</p>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-butter/70">
                Bakery · Est. 2021
              </p>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/55">
            Slow-fermented breads, laminated pastries and cakes made in small batches.
            Baked with patience, picked up warm.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href={`mailto:${SITE.email}`}
              className="grid size-9 place-items-center rounded-full bg-cream/8 transition hover:bg-cream/15 hover:text-cream"
              aria-label="Email us"
            >
              <Mail className="size-4" />
            </a>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="grid size-9 place-items-center rounded-full bg-cream/8 transition hover:bg-cream/15 hover:text-cream"
              aria-label="Call us"
            >
              <Phone className="size-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="grid size-9 place-items-center rounded-full bg-cream/8 transition hover:bg-cream/15 hover:text-cream"
              aria-label="Instagram"
            >
              <Instagram className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-butter/80">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="transition hover:text-cream" href="/products">All bakes</Link></li>
            <li><Link className="transition hover:text-cream" href="/products?category=sourdough">Sourdough</Link></li>
            <li><Link className="transition hover:text-cream" href="/products?category=pastries">Pastries</Link></li>
            <li><Link className="transition hover:text-cream" href="/products?category=cakes">Celebration cakes</Link></li>
            <li><Link className="transition hover:text-cream" href="/custom-requests">Custom requests</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-butter/80">Account</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="transition hover:text-cream" href="/login">Sign in</Link></li>
            <li><Link className="transition hover:text-cream" href="/register">Create account</Link></li>
            <li><Link className="transition hover:text-cream" href="/orders">Track an order</Link></li>
            <li><Link className="transition hover:text-cream" href="/account">My profile</Link></li>
            <li><Link className="transition hover:text-cream" href="/cart">Shopping bag</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-butter/80">Visit the bakery</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-butter/70" />
              <span>{SITE.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-butter/70" />
              <span>{SITE.phone}</span>
            </li>
            <li className="text-cream/50">Tue–Sun · 9:00 AM – 6:00 PM<br />Closed Mondays</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="wrap flex flex-col items-center justify-between gap-3 py-5 text-[0.72rem] text-cream/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Nana&apos;s Crumbs. Baked in Quezon City.</p>
          <div className="flex items-center gap-4">
            <span>GCash · Bank transfer · Cash on pickup</span>
            {demoMode && (
              <span className="rounded-full border border-butter/25 px-2.5 py-0.5 font-semibold text-butter/70">
                Demo mode · local data
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
