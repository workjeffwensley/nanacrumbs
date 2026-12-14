import Link from "next/link";
import { Wheat } from "lucide-react";
import { SITE } from "@/lib/site";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* brand panel */}
      <div className="relative hidden overflow-hidden bg-espresso p-10 text-cream lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1400&q=80)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/80 to-espresso/30" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-cream/10 text-butter backdrop-blur">
            <Wheat className="size-5" />
          </span>
          <div>
            <p className="font-display text-xl text-cream">Nana&apos;s Crumbs</p>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.28em] text-butter/70">
              Bakery · Est. 2021
            </p>
          </div>
        </div>
        <div className="relative max-w-md">
          <p className="font-display text-[2.6rem] leading-[1.05] text-cream">
            &ldquo;You can&apos;t rush bread. Or a good cake. Or much of anything worth waiting for.&rdquo;
          </p>
          <p className="mt-5 text-sm font-semibold text-butter/80">— Nana Ana, founder</p>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[0.7rem] font-semibold uppercase tracking-wider text-cream/50">
            <span>36-hour sourdough</span>
            <span>72-layer pastry</span>
            <span>Small batches only</span>
          </div>
        </div>
        <p className="relative text-xs text-cream/40">{SITE.address}</p>
      </div>

      {/* form panel */}
      <div className="flex flex-col bg-cream">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2 text-sm font-bold text-chocolate/70 hover:text-espresso lg:invisible">
            <Wheat className="size-4 text-caramel" /> Nana&apos;s Crumbs
          </Link>
          <Link href="/" className="text-sm font-semibold text-chocolate/50 hover:text-chocolate">
            ← Back to bakery
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-14 pt-4 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
