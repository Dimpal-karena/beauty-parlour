import { cx, initials } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({ overline, title, sub, actions }: { overline: string; title: ReactNode; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="overline mb-1.5">{overline}</p>
        <h1 className="font-display text-[34px] leading-tight font-medium tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-black/45">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("card", className)}>{children}</div>;
}

export function StatCard({ icon: Icon, label, value, sub, dark }: { icon: LucideIcon; label: string; value: string; sub?: ReactNode; dark?: boolean }) {
  return (
    <div className={cx("card-hover rounded-2xl p-5", dark ? "bg-[#171313] text-white shadow-[0_18px_40px_-18px_rgba(23,19,19,.5)]" : "card")}>
      <div className="flex items-center justify-between">
        <span className={cx("flex h-9 w-9 items-center justify-center rounded-xl", dark ? "bg-white/10 text-[#e8b4b8]" : "bg-[#b76e79]/10 text-[#96525d]")}>
          <Icon size={17} strokeWidth={1.8} />
        </span>
        {sub}
      </div>
      <p className={cx("mt-4 text-[11px] font-semibold uppercase tracking-[0.14em]", dark ? "text-white/50" : "text-black/40")}>{label}</p>
      <p className="font-display mt-0.5 text-[27px] font-medium tracking-tight">{value}</p>
    </div>
  );
}

const TONES = { green: "badge-green", amber: "badge-amber", red: "badge-red", rose: "badge-rose", gray: "badge-gray", dark: "badge-dark" } as const;
export type Tone = keyof typeof TONES;

export function Badge({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cx("badge", TONES[tone], className)}>{children}</span>;
}

const STATUS_TONE: Record<string, Tone> = {
  booked: "gray", confirmed: "rose", completed: "green", cancelled: "red", "no-show": "amber",
  paid: "green", partial: "amber", unpaid: "red", available: "green", "on-leave": "amber",
};
export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? "gray"}>{status}</Badge>;
}

export function Avatar({ name, id, color, size = 36, className }: { name: string; id: number; color?: string; size?: number; className?: string }) {
  const c = color ?? ["#B76E79", "#8A6FA8", "#C9973B", "#5B8C7B", "#7A8FB7", "#B0655F"][id % 6];
  return (
    <span
      className={cx("flex shrink-0 items-center justify-center rounded-full font-semibold text-white", className)}
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(135deg, ${c}dd, ${c})`, boxShadow: `0 4px 12px -4px ${c}66` }}
    >
      {initials(name)}
    </span>
  );
}

export function SectionTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-medium tracking-tight">{title}</h2>
        {sub && <p className="text-xs text-black/40">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, sub }: { icon: LucideIcon; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-black/[0.04] text-black/35"><Icon size={19} strokeWidth={1.6} /></span>
      <p className="text-sm font-medium text-black/60">{title}</p>
      {sub && <p className="mt-1 text-xs text-black/35">{sub}</p>}
    </div>
  );
}

export function Bar({ value, max, color = "#B76E79" }: { value: number; max: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, max ? (value / max) * 100 : 0)}%`, background: color }} />
    </div>
  );
}
