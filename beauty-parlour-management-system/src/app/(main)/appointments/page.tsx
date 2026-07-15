import { AppointmentRow } from "@/components/appointment-row";
import { NewAppointmentDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { getAppointmentBoard, getFormData } from "@/lib/queries";
import { cx, fmtDay, toISODate } from "@/lib/utils";
import { CalendarDays, Plus } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { date } = await searchParams;
  const board = await getAppointmentBoard(date);
  const form = await getFormData();
  const isToday = board.dayISO === toISODate(new Date());

  return (
    <div>
      <PageHeader
        overline="Scheduling"
        title={<>Appointment <span className="rose-text italic">studio</span></>}
        sub="Book, reschedule and complete visits — invoices generate on completion."
        actions={<NewAppointmentDialog {...form} trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New appointment</button>} />}
      />

      {/* Week strip */}
      <Reveal>
        <Card className="mb-6 flex items-stretch gap-1 overflow-x-auto p-2 scrollbar-hide">
          {board.week.map((d) => (
            <Link
              key={d.iso} href={`/appointments?date=${d.iso}`}
              className={cx(
                "flex min-w-[88px] flex-1 flex-col items-center rounded-2xl px-4 py-3 transition-all",
                d.iso === board.dayISO ? "bg-[#171313] text-white shadow-lg" : "hover:bg-black/[0.035]",
              )}
            >
              <span className={cx("text-[10px] font-semibold uppercase tracking-widest", d.iso === board.dayISO ? "text-[#e8b4b8]" : "text-black/35")}>{d.label}</span>
              <span className="font-display mt-0.5 text-xl font-medium">{d.num}</span>
              <span className={cx("mt-1 flex h-1.5 items-center gap-0.5")}>
                {Array.from({ length: Math.min(5, d.count) }).map((_, i) => (
                  <span key={i} className={cx("h-1.5 w-1.5 rounded-full", d.iso === board.dayISO ? "bg-[#e8b4b8]" : "bg-[#b76e79]/50")} />
                ))}
              </span>
            </Link>
          ))}
        </Card>
      </Reveal>

      <Reveal delay={0.05}>
        <Card className="p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-lg font-medium tracking-tight">
              {isToday ? "Today" : fmtDay(new Date(`${board.dayISO}T00:00:00`))}
              <span className="ml-2 text-sm font-normal text-black/35">{board.appts.length} bookings</span>
            </h2>
            {!isToday && <Link href="/appointments" className="btn btn-ghost btn-xs">Back to today</Link>}
          </div>
          <div className="divide-y divide-black/[0.05]">
            {board.appts.map((a) => <AppointmentRow key={a.id} appt={a} />)}
          </div>
          {board.appts.length === 0 && <EmptyState icon={CalendarDays} title="Nothing booked for this day" sub="Use “New appointment” to fill the chair." />}
        </Card>
      </Reveal>
    </div>
  );
}
