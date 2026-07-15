import { CategoryDonut, MonthlyBars } from "@/components/charts";
import { Reveal } from "@/components/motion";
import { Bar, Card, PageHeader, StatCard } from "@/components/ui";
import { getReports } from "@/lib/queries";
import { fmtDate, inr, loyaltyTier } from "@/lib/utils";
import { CalendarCheck2, CircleDollarSign, Scissors, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const r = await getReports();
  const peak = Math.max(1, ...r.staffBoard.map((s) => s.revenue));

  return (
    <div>
      <PageHeader
        overline="Intelligence"
        title={<>Reports & <span className="rose-text italic">analytics</span></>}
        sub="Real-time numbers across revenue, services, staff and clientele."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Reveal><StatCard dark icon={CircleDollarSign} label="Lifetime revenue" value={inr(r.totalRevenue)} /></Reveal>
        <Reveal delay={0.05}><StatCard icon={CalendarCheck2} label="Visits completed" value={String(r.totalVisits)} /></Reveal>
        <Reveal delay={0.1}><StatCard icon={Users} label="Customers" value={String(r.customerCount)} /></Reveal>
        <Reveal delay={0.15}><StatCard icon={Scissors} label="Avg ticket" value={inr(r.totalVisits ? r.totalRevenue / Math.max(1, r.totalVisits) : 0)} /></Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Reveal delay={0.05} className="lg:col-span-3">
          <Card className="p-6">
            <div className="mb-3.5">
              <h2 className="font-display text-lg font-medium">Monthly collections</h2>
              <p className="text-xs text-black/40">Last 6 months · current month highlighted</p>
            </div>
            <MonthlyBars data={r.months} />
          </Card>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-2">
          <Card className="p-6">
            <div className="mb-3.5">
              <h2 className="font-display text-lg font-medium">Revenue by category</h2>
              <p className="text-xs text-black/40">Where the money comes from</p>
            </div>
            <CategoryDonut data={r.categories} />
            <div className="mt-3 space-y-1.5">
              {r.categories.slice(0, 5).map((c, i) => (
                <div key={c.name} className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2 text-black/55">
                    <span className="h-2 w-2 rounded-full" style={{ background: ["#B76E79", "#171313", "#E8B4B8", "#C9973B", "#8A6FA8"][i % 5] }} />
                    {c.name}
                  </span>
                  <span className="font-semibold tabular-nums">{inr(c.value)}</span>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Reveal delay={0.05}>
          <Card className="p-6">
            <div className="mb-4">
              <h2 className="font-display text-lg font-medium">Staff leaderboard</h2>
              <p className="text-xs text-black/40">All-time completed visits & revenue</p>
            </div>
            <div className="space-y-4">
              {r.staffBoard.map((s, i) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className="font-display w-6 text-center text-sm italic text-black/30">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold text-white" style={{ background: s.color }}>{s.name[0]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between">
                      <p className="truncate text-[13px] font-medium">{s.name} <span className="font-normal text-black/35">· {s.role}</span></p>
                      <p className="text-[12px] font-semibold tabular-nums">{inr(s.revenue)}</p>
                    </div>
                    <div className="mt-1.5"><Bar value={s.revenue} max={peak} color={s.color} /></div>
                    <p className="mt-1 text-[10.5px] text-black/35">{s.visits} visits completed</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="overflow-x-auto p-0">
            <div className="p-6 pb-3">
              <h2 className="font-display text-lg font-medium">Top customers</h2>
              <p className="text-xs text-black/40">By lifetime value</p>
            </div>
            <table className="tbl">
              <thead><tr><th>Customer</th><th>Tier</th><th>Since</th><th className="text-right">Lifetime value</th></tr></thead>
              <tbody>
                {r.topCustomers.map((c) => (
                  <tr key={c.id}>
                    <td className="font-medium">{c.name}</td>
                    <td><span className="badge badge-rose">{loyaltyTier(c.loyaltyPoints)}</span></td>
                    <td className="text-black/45">{fmtDate(c.createdAt)}</td>
                    <td className="text-right font-semibold tabular-nums">{inr(c.lifetimeValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
