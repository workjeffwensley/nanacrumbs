import { ORDER_STATUS_META, type OrderStatus, type PaymentStatus } from "../types";
import { cn } from "../utils";

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span className={cn("chip border", meta.tone, className)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {meta.label}
    </span>
  );
}

const PAYMENT_TONE: Record<PaymentStatus, string> = {
  unpaid: "bg-stone-100 text-stone-600 border-stone-200",
  submitted: "bg-sky-100 text-sky-800 border-sky-200",
  verified: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-700 border-rose-200",
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  submitted: "Receipt submitted",
  verified: "Payment verified",
  rejected: "Receipt rejected",
};

export function PaymentBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  return (
    <span className={cn("chip border", PAYMENT_TONE[status], className)}>
      {PAYMENT_LABEL[status]}
    </span>
  );
}
