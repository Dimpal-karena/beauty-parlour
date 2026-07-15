import { completeAppointment, setAppointmentStatus } from "@/lib/actions";
import type { FullAppt } from "@/lib/queries";
import { fmtTime, inr, toISODate } from "@/lib/utils";
import { CalendarClock, Check, CheckCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { RescheduleDialog } from "./forms";
import { Avatar, StatusBadge } from "./ui";

export function AppointmentRow({ appt }: { appt: FullAppt }) {
  const start = new Date(appt.startAt);
  const time = `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;
  const active = appt.status === "booked" || appt.status === "confirmed";
  return (
    <div className="flex flex-wrap items-center gap-3 py-3">
      <div className="w-[64px] shrink-0">
        <p className="text-[13px] font-semibold tabular-nums">{fmtTime(start)}</p>
        {appt.service && <p className="text-[10.5px] text-black/35">{appt.service.durationMin} min</p>}
      </div>
      <Avatar name={appt.customer?.name ?? "?"} id={appt.customerId} size={34} />
      <div className="min-w-0 flex-1">
        <Link href={`/customers/${appt.customerId}`} className="block truncate text-[13.5px] font-medium hover:text-[#96525d]">
          {appt.customer?.name ?? "Customer"}
        </Link>
        <p className="truncate text-xs text-black/40">
          {appt.service?.name} · <span className="text-[#96525d]">{appt.staff?.name}</span>
        </p>
      </div>
      <span className="hidden text-[13px] font-medium tabular-nums text-black/60 sm:block">{inr(appt.price)}</span>
      <StatusBadge status={appt.status} />
      {active && (
        <div className="flex items-center gap-1.5">
          {appt.status === "booked" && (
            <form action={setAppointmentStatus}>
              <input type="hidden" name="id" value={appt.id} /><input type="hidden" name="status" value="confirmed" />
              <button className="icon-btn" title="Confirm"><Check size={14} /></button>
            </form>
          )}
          <form action={completeAppointment}>
            <input type="hidden" name="id" value={appt.id} />
            <button className="icon-btn rose" title="Complete & invoice"><CheckCheck size={14} /></button>
          </form>
          <RescheduleDialog id={appt.id} date={toISODate(start)} time={time} trigger={
            <button type="button" className="icon-btn" title="Reschedule"><CalendarClock size={14} /></button>
          } />
          <form action={setAppointmentStatus}>
            <input type="hidden" name="id" value={appt.id} /><input type="hidden" name="status" value="cancelled" />
            <button className="icon-btn" title="Cancel"><XCircle size={14} /></button>
          </form>
        </div>
      )}
    </div>
  );
}
