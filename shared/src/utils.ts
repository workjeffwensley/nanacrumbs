import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { SITE } from "./site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function peso(n: number, opts: { compact?: boolean } = {}) {
  if (opts.compact && n >= 1000) {
    return `₱${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  }
  return `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function formatDate(ts: number | string, withTime = false) {
  const d = typeof ts === "number" ? new Date(ts) : new Date(ts + "T00:00:00");
  if (Number.isNaN(d.getTime())) return String(ts);
  const date = d.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!withTime) return date;
  const time = new Date(ts).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${date} · ${time}`;
}

export function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(ts);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function orderCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `NC-${out}`;
}

export function uid(prefix = "") {
  return (
    prefix +
    Math.random().toString(36).slice(2, 10) +
    Date.now().toString(36).slice(-4)
  );
}

export function toDateInputValue(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Upcoming pickup days (Tue–Sun), starting after the required lead time. */
export function upcomingPickupDays(count = 14, minLeadDays = 1): { value: string; label: string; sub: string }[] {
  const out: { value: string; label: string; sub: string }[] = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() + Math.max(1, minLeadDays));
  for (let i = 0; i < SITE.maxAdvanceDays && out.length < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    if (!SITE.openDays.includes(d.getDay())) continue;
    out.push({
      value: toDateInputValue(d),
      label: d.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" }),
      sub: d.toLocaleDateString("en-PH", { weekday: "long" }),
    });
  }
  return out;
}

export function isPastPickupDate(value: string) {
  const d = new Date(value + "T23:59:59");
  return d.getTime() < Date.now();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string) {
  return /^[0-9+\s()-]{7,16}$/.test(phone.trim());
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max);
}
