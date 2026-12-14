import type { ReactNode } from "react";
import { cn } from "../utils";

export function EmptyState({
  emoji = "🥖",
  title,
  description,
  action,
  className,
}: {
  emoji?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-[1.5rem] border border-dashed border-chocolate/20 bg-parchment/40 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="grid size-20 place-items-center rounded-full bg-cream text-4xl shadow-sm">
        {emoji}
      </span>
      <div className="max-w-sm">
        <p className="font-display text-2xl text-espresso">{title}</p>
        {description && <p className="mt-1.5 text-sm leading-relaxed text-chocolate/60">{description}</p>}
      </div>
      {action}
    </div>
  );
}
