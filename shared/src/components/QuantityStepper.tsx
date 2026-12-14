"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "../utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const btn =
    size === "sm" ? "size-8" : "size-10";
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-chocolate/15 bg-white/80",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={cn(
          "grid place-items-center rounded-full text-chocolate/70 transition hover:bg-chocolate/5 disabled:opacity-30",
          btn,
        )}
        aria-label="Decrease quantity"
      >
        <Minus className={size === "sm" ? "size-3.5" : "size-4"} />
      </button>
      <span
        className={cn(
          "text-center font-bold tabular",
          size === "sm" ? "w-7 text-xs" : "w-10 text-sm",
        )}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={cn(
          "grid place-items-center rounded-full text-chocolate/70 transition hover:bg-chocolate/5 disabled:opacity-30",
          btn,
        )}
        aria-label="Increase quantity"
      >
        <Plus className={size === "sm" ? "size-3.5" : "size-4"} />
      </button>
    </div>
  );
}
