"use client";

import { useState } from "react";
import { Building2, Check, Copy, Landmark, Smartphone, Wallet } from "lucide-react";
import type { PaymentMethod } from "@/lib/types";
import { SITE } from "@/lib/site";
import { peso } from "@/lib/utils";

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-chocolate/10 bg-[#fffdf9] px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-[0.6rem] font-bold uppercase tracking-wider text-chocolate/40">{label}</p>
        <p className="truncate text-sm font-bold text-espresso">{value}</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            /* clipboard unavailable */
          }
        }}
        className="grid size-8 shrink-0 place-items-center rounded-lg bg-parchment text-chocolate/60 transition hover:bg-crust/20 hover:text-maple"
        aria-label={`Copy ${label}`}
      >
        {copied ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

export function PaymentInstructions({
  method,
  amount,
  code,
  compact = false,
}: {
  method: PaymentMethod;
  amount: number;
  code?: string;
  compact?: boolean;
}) {
  if (method === "cash_pickup") {
    return (
      <div className="rounded-2xl border border-chocolate/12 bg-parchment/40 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-espresso">
          <Wallet className="size-4 text-caramel" /> Cash on pickup
        </p>
        <p className="mt-2 text-sm leading-relaxed text-chocolate/65">
          Your order is reserved. Bring <strong>{peso(amount)}</strong> in cash when you pick up
          your order. Please bring exact change if you can — it keeps the line moving.
        </p>
        <p className="mt-2 text-xs text-chocolate/45">
          No receipt upload needed. We&apos;ll mark your order paid at the counter.
        </p>
      </div>
    );
  }

  if (method === "gcash") {
    return (
      <div className={compact ? "" : "space-y-3"}>
        <div className="rounded-2xl border border-chocolate/12 bg-[#e8f3ff]/50 p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-espresso">
            <Smartphone className="size-4 text-[#0072e5]" /> Pay via GCash
          </p>
          <div className="mt-3 grid gap-2">
            <CopyRow label="GCash number" value={SITE.gcash.number} />
            <CopyRow label="Account name" value={SITE.gcash.name} />
            <CopyRow label="Amount to send" value={peso(amount)} />
          </div>
          <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-chocolate/60">
            <li>1. Open GCash → Send Money → Express Send.</li>
            <li>2. Enter the number above and send exactly {peso(amount)}.</li>
            <li>
              3. In the &ldquo;Message&rdquo; field, put your order code
              {code ? <strong> {code}</strong> : ""} so we can match it.
            </li>
            <li>4. Screenshot the confirmation and upload it below.</li>
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "space-y-3"}>
      <div className="rounded-2xl border border-chocolate/12 bg-[#fff8e8]/70 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-espresso">
          <Landmark className="size-4 text-caramel" /> Pay via bank transfer
        </p>
        <div className="mt-3 grid gap-2">
          <CopyRow label="Bank" value={SITE.bank.bank} />
          <CopyRow label="Account name" value={SITE.bank.accountName} />
          <CopyRow label="Account number" value={SITE.bank.accountNumber} />
          <CopyRow label="Amount to send" value={peso(amount)} />
        </div>
        <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-chocolate/60">
          <li>1. Transfer {peso(amount)} to the account above.</li>
          <li>
            2. Use your order code
            {code ? <strong> {code}</strong> : ""} as the transfer reference.
          </li>
          <li>3. Upload a screenshot or photo of your confirmation below.</li>
        </ol>
        <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-chocolate/45">
          <Building2 className="size-3.5" /> Transfers may take a few minutes to reflect.
        </p>
      </div>
    </div>
  );
}
