import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
        {eyebrow && (
          <p className="mb-3 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-caramel">
            <span className="h-px w-6 bg-crust" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h2 className="text-balance text-3xl leading-[1.05] text-espresso sm:text-4xl md:text-[2.75rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-pretty text-[0.98rem] leading-relaxed text-chocolate/65">
            {description}
          </p>
        )}
      </div>
      {action && (
        <a
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-chocolate underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </a>
      )}
    </div>
  );
}
