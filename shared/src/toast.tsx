"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "./utils";

type Tone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: Tone;
}

interface ToastContextValue {
  toast: (input: { title: string; description?: string; tone?: Tone }) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, description, tone = "success" }: { title: string; description?: string; tone?: Tone }) => {
      const id = ++counter.current;
      setItems((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-4 z-[90] flex w-[min(92vw,22rem)] flex-col gap-2.5">
        {items.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3.5 shadow-[var(--shadow-lift)] backdrop-blur",
              "animate-[fade-up_0.35s_cubic-bezier(0.22,1,0.36,1)_both]",
              t.tone === "success" && "border-emerald-200 bg-emerald-50/95 text-emerald-900",
              t.tone === "error" && "border-rose-200 bg-rose-50/95 text-rose-900",
              t.tone === "info" && "border-amber-200 bg-[#fffaf0]/95 text-chocolate",
            )}
          >
            <span className="mt-0.5 shrink-0">
              {t.tone === "success" && <CheckCircle2 className="size-5 text-emerald-600" />}
              {t.tone === "error" && <XCircle className="size-5 text-rose-600" />}
              {t.tone === "info" && <Info className="size-5 text-caramel" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-tight">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs leading-snug opacity-80">{t.description}</p>
              )}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="mt-0.5 rounded-full p-1 opacity-50 transition hover:bg-black/5 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx.toast;
}
