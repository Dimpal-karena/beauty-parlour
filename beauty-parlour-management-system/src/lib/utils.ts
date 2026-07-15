import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cx = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const inr = (n: number) => "₹" + new Intl.NumberFormat("en-IN").format(Math.round(n));

export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const fmtDay = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

export const fmtTime = (d: Date | string) =>
  new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });

export const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const daysAgo = (n: number) => new Date(Date.now() - n * 86400000);
export const daysAhead = (n: number) => new Date(Date.now() + n * 86400000);

export const toISODate = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export const initials = (name: string) =>
  name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export const AVATAR_HUES = ["#B76E79", "#8A6FA8", "#C9973B", "#5B8C7B", "#7A8FB7", "#B0655F"];

export const avatarColor = (id: number) => AVATAR_HUES[id % AVATAR_HUES.length];

/** Normalize Indian phone numbers for wa.me links */
export const waPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
};

export const waLink = (phone: string, message: string) =>
  `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(message)}`;

export const monthLabel = (d: Date) =>
  d.toLocaleDateString("en-IN", { month: "short" });

export const loyaltyTier = (points: number) =>
  points >= 2500 ? "Platinum" : points >= 1200 ? "Gold" : points >= 400 ? "Silver" : "Member";
