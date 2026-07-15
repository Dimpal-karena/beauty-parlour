import { NewStaffDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Avatar, Bar, Card, PageHeader, StatusBadge } from "@/components/ui";
import { toggleStaffStatus } from "@/lib/actions";
import { getStaffBoard } from "@/lib/queries";
import { inr } from "@/lib/utils";
import { CalendarCheck2, Phone, Plus, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const { staff } = await getStaffBoard();
  const peak = Math.max(1, ...staff.map((s) => s.monthRevenue));

  return (
    <div>
      <PageHeader
        overline="Team"
        title={<>Staff <span className="rose-text italic">collective</span></>}
        sub={`${staff.filter((s) => s.status === "available").length} on the floor today · ${staff.length} total.`}
        actions={<NewStaffDialog trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New member</button>} />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {staff.map((s, i) => (
          <Reveal key={s.id} delay={i * 0.05}>
            <Card className="card-hover p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <Avatar name={s.name} id={s.id} color={s.color} size={48} />
                  <div>
                    <p className="text-[15px] font-medium leading-tight">{s.name}</p>
                    <p className="text-xs text-black/40">{s.role}</p>
                  </div>
                </div>
                <form action={toggleStaffStatus}>
                  <input type="hidden" name="id" value={s.id} />
                  <button title="Toggle availability"><StatusBadge status={s.status} /></button>
                </form>
              </div>

              {s.specialties && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.specialties.split(",").map((sp) => (
                    <span key={sp} className="rounded-full bg-black/[0.04] px-2.5 py-1 text-[10.5px] font-medium text-black/55">{sp.trim()}</span>
                  ))}
                </div>
              )}

              <p className="mt-4 flex items-center gap-2 text-xs text-black/40"><Phone size={12} /> {s.phone}</p>

              <div className="mt-5 space-y-3 border-t border-black/[0.05] pt-4">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-1.5 text-black/45"><CalendarCheck2 size={13} /> Today</span>
                  <span className="font-semibold">{s.todayCount} bookings</span>
                </div>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="flex items-center gap-1.5 text-black/45"><TrendingUp size={13} /> This month</span>
                  <span className="font-semibold">{s.monthVisits} visits · {inr(s.monthRevenue)}</span>
                </div>
                <Bar value={s.monthRevenue} max={peak} color={s.color} />
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
