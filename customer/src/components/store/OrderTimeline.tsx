import { Check, Clock } from "lucide-react";
import { ORDER_FLOW, ORDER_STATUS_META, type Order } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
        <p className="text-sm font-bold text-rose-800">This order was cancelled</p>
        {order.timeline.find((t) => t.status === "cancelled")?.note && (
          <p className="mt-1 text-xs text-rose-700/70">
            {order.timeline.find((t) => t.status === "cancelled")?.note}
          </p>
        )}
      </div>
    );
  }

  const currentIndex = Math.max(0, ORDER_FLOW.indexOf(order.status));

  return (
    <ol className="relative space-y-0">
      {ORDER_FLOW.map((status, i) => {
        const entry = [...order.timeline].reverse().find((t) => t.status === status);
        const done = i < currentIndex;
        const active = i === currentIndex;
        const meta = ORDER_STATUS_META[status];
        return (
          <li key={status} className="relative flex gap-3 pb-5 last:pb-0">
            {i < ORDER_FLOW.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[0.7rem] top-6 h-full w-px",
                  done ? "bg-emerald-400/60" : "bg-chocolate/12",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 text-[0.6rem] font-bold",
                done && "border-emerald-500 bg-emerald-500 text-white",
                active && "border-espresso bg-espresso text-cream ring-4 ring-espresso/10",
                !done && !active && "border-chocolate/20 bg-cream text-chocolate/40",
              )}
            >
              {done ? <Check className="size-3.5" /> : active ? <span className="size-2 rounded-full bg-butter" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <p
                  className={cn(
                    "text-sm font-bold",
                    active ? "text-espresso" : done ? "text-chocolate/75" : "text-chocolate/40",
                  )}
                >
                  {meta.label}
                </p>
                {entry && (
                  <p className="flex items-center gap-1 text-[0.65rem] font-medium text-chocolate/40">
                    <Clock className="size-3" /> {formatDate(entry.at, true)}
                  </p>
                )}
              </div>
              <p
                className={cn(
                  "mt-0.5 text-xs leading-snug",
                  active ? "text-chocolate/65" : "text-chocolate/35",
                )}
              >
                {entry?.note ?? meta.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
