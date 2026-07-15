import { AppointmentRow } from "@/components/appointment-row";
import { RevenueArea } from "@/components/charts";
import { NewAppointmentDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Card, SectionTitle, StatCard, Badge } from "@/components/ui";
import { getDashboard, getFormData } from "@/lib/queries";
import { fmtDay, inr } from "@/lib/utils";
import {
  CalendarDays, CircleDollarSign, Package, Receipt, Sparkles, TrendingUp, UserPlus, Users, Wallet,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const ACT_ICONS: Record<string, typeof CalendarDays> = {
  appointment: CalendarDays, invoice: Receipt, customer: UserPlus, inventory: Package, info: Sparkles,
};

export default async function Dashboard() {
  const d = await getDashboard();
  const form = await getFormData();
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Reveal>
        <section className="relative overflow-hidden rounded-3xl bg-[#171313] px-6 py-8 text-white sm:px-9">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#b76e79]/25 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-32 right-40 h-56 w-56 rounded-full bg-[#e8b4b8]/10 blur-[80px]" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e8b4b8]">{today}</p>
              <h1 className="font-display mt-2 text-[32px] font-medium leading-tight tracking-tight sm:text-[38px]">
                Good day, <span className="rose-text italic">Atelier.</span>
              </h1>
              <p className="mt-1.5 max-w-md text-sm text-white/50">
                {d.apptsToday} appointments on the floor · {d.pendingTop.length} dues awaiting collection.
              </p>
            </div>
            <div className="flex gap-2.5">
              <NewAppointmentDialog {...form} trigger={<button type="button" className="btn btn-rose">New appointment</button>} />
              <Link href="/billing" className="btn border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]">New invoice</Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Reveal delay={0.05}><StatCard dark icon={CircleDollarSign} label="Revenue today" value={inr(d.revenueToday)} sub={<Badge tone="dark">collected</Badge>} /></Reveal>
        <Reveal delay={0.1}><StatCard icon={CalendarDays} label="Appointments today" value={String(d.apptsToday)} sub={<TrendingUp size={16} className="text-emerald-600" />} /></Reveal>
        <Reveal delay={0.15}><StatCard icon={Users} label="Customers today" value={String(d.customersToday)} sub={<span className="text-[10px] font-semibold uppercase tracking-wider text-black/30">distinct</span>} /></Reveal>
        <Reveal delay={0.2}><StatCard icon={Wallet} label="Pending payments" value={inr(d.outstanding)} sub={<span className="text-[10px] font-semibold uppercase tracking-wider text-[#b34040]">due</span>} /></Reveal>
      </div>

      {/* Chart + Schedule */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Reveal delay={0.05} className="lg:col-span-2">
          <Card className="p-6">
            <SectionTitle title="Revenue flow" sub="Collections · last 14 days" action={<Badge tone="rose">live</Badge>} />
            <RevenueArea data={d.revenueSeries} />
          </Card>
        </Reveal>
        <Reveal delay={0.1}>
          <Card className="flex h-full flex-col p-6">
            <SectionTitle title="Today's schedule" sub={fmtDay(new Date())} action={<Link href="/appointments" className="text-xs font-medium text-[#96525d] hover:underline">View all</Link>} />
            <div className="divide-y divide-black/[0.05]">
              {d.todayAppts.slice(0, 5).map((a) => <AppointmentRow key={a.id} appt={a} />)}
              {d.todayAppts.length === 0 && <p className="py-8 text-center text-sm text-black/35">No appointments today — the floor is yours.</p>}
            </div>
          </Card>
        </Reveal>
      </div>

      {/* Three-column insight strip */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Reveal delay={0.05}>
          <Card className="p-6">
            <SectionTitle title="Popular services" sub="by booking volume" />
            <div className="space-y-3.5">
              {d.popular.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className="font-display w-5 text-center text-sm italic text-black/30">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{s.name}</p>
                    <p className="text-[11px] text-black/35">{s.category}</p>
                  </div>
                  <span className="text-[12px] font-semibold tabular-nums text-black/50">{s.count}×</span>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
        <Reveal delay={0.1}>
          <Card className="p-6">
            <SectionTitle title="Staff performance" sub="completed visits · 7 days" />
            <div className="space-y-3.5">
              {d.staffPerf.map((s) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ background: s.color }}>
                    {s.name[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{s.name}</p>
                    <p className="text-[11px] text-black/35">{s.visits} visits</p>
                  </div>
                  <span className="text-[12px] font-semibold tabular-nums text-black/60">{inr(s.revenue)}</span>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
        <Reveal delay={0.15}>
          <Card className="p-6">
            <SectionTitle title="Outstanding dues" sub="top unpaid balances" action={<Link href="/billing" className="text-xs font-medium text-[#96525d] hover:underline">Collect</Link>} />
            <div className="space-y-3.5">
              {d.pendingTop.map((i) => (
                <div key={i.id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b76e79]/10"><Receipt size={13} className="text-[#96525d]" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{i.customer?.name}</p>
                    <p className="text-[11px] text-black/35">{i.number} · {i.status}</p>
                  </div>
                  <span className="text-[12px] font-semibold tabular-nums text-[#b34040]">{inr(i.total - i.paidAmount)}</span>
                </div>
              ))}
              {d.pendingTop.length === 0 && <p className="py-6 text-center text-sm text-black/35">All clear — nothing pending.</p>}
            </div>
          </Card>
        </Reveal>
      </div>

      {/* Activity */}
      <Reveal>
        <Card className="p-6">
          <SectionTitle title="Recent activity" sub="everything happening across the studio" />
          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
            {d.recentActs.map((a) => {
              const Icon = ACT_ICONS[a.type] ?? Sparkles;
              return (
                <div key={a.id} className="flex items-start gap-3 border-b border-black/[0.04] py-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#b76e79]/10"><Icon size={13} className="text-[#96525d]" /></span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-snug text-black/70">{a.message}</p>
                    <p className="mt-0.5 text-[10.5px] text-black/30">{new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {new Date(a.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </Reveal>
    </div>
  );
}
