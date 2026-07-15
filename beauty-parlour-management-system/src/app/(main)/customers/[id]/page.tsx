import { NewAppointmentDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Avatar, Badge, Card, PageHeader, StatusBadge } from "@/components/ui";
import { updateCustomerNotes } from "@/lib/actions";
import { getCustomer, getFormData } from "@/lib/queries";
import { fmtDate, fmtTime, inr, loyaltyTier } from "@/lib/utils";
import { CalendarDays, Crown, Mail, Phone, Receipt, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getCustomer(Number(id));
  if (!data) notFound();
  const { customer: c, timeline, spend, due } = data;
  const form = await getFormData();

  return (
    <div>
      <Link href="/customers" className="mb-4 inline-block text-xs font-medium text-black/40 hover:text-[#96525d]">← All customers</Link>
      <PageHeader
        overline="Customer profile"
        title={c.name}
        sub={`Member since ${fmtDate(c.createdAt)}${c.birthday ? ` · Birthday ${c.birthday.split("-").reverse().join("/")}` : ""}`}
        actions={<NewAppointmentDialog {...form} presetCustomer={c.id} trigger={<button type="button" className="btn btn-rose">Book appointment</button>} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6">
          <Reveal>
            <Card className="p-6">
              <div className="flex items-center gap-4">
                <Avatar name={c.name} id={c.id} size={56} />
                <div>
                  <Badge tone="dark"><Crown size={10} /> {loyaltyTier(c.loyaltyPoints)}</Badge>
                  <p className="mt-1.5 text-xs text-black/45">{c.loyaltyPoints.toLocaleString("en-IN")} loyalty points</p>
                </div>
              </div>
              <div className="mt-5 space-y-2.5 text-[13px]">
                <p className="flex items-center gap-2.5 text-black/60"><Phone size={13} className="text-black/30" /> {c.phone}</p>
                {c.email && <p className="flex items-center gap-2.5 text-black/60"><Mail size={13} className="text-black/30" /> {c.email}</p>}
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-black/[0.06] pt-4 text-center">
                <div><p className="font-display text-lg font-medium">{c.totalVisits}</p><p className="text-[10px] uppercase tracking-wider text-black/35">Visits</p></div>
                <div><p className="font-display text-lg font-medium">{inr(spend)}</p><p className="text-[10px] uppercase tracking-wider text-black/35">Spent</p></div>
                <div><p className="font-display text-lg font-medium text-[#b34040]">{inr(due)}</p><p className="text-[10px] uppercase tracking-wider text-black/35">Due</p></div>
              </div>
            </Card>
          </Reveal>

          <Reveal delay={0.05}>
            <Card className="p-6">
              <h3 className="font-display mb-3 text-base font-medium">Stylist notes</h3>
              <form action={updateCustomerNotes}>
                <input type="hidden" name="id" value={c.id} />
                <textarea name="notes" rows={5} defaultValue={c.notes} className="field resize-none text-[13px]" placeholder="Allergies, colour formulas, preferences…" />
                <button className="btn btn-ghost btn-xs mt-3"><Save size={13} /> Save notes</button>
              </form>
            </Card>
          </Reveal>
        </div>

        {/* Timeline */}
        <Reveal delay={0.1} className="lg:col-span-2">
          <Card className="p-6">
            <h3 className="font-display mb-4 text-base font-medium">Timeline</h3>
            <div className="relative space-y-0 before:absolute before:bottom-2 before:left-[13px] before:top-2 before:w-px before:bg-black/[0.07]">
              {timeline.map((t, i) => (
                <div key={i} className="relative flex gap-4 py-3">
                  <span className="z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/[0.06] bg-white shadow-sm">
                    {t.kind === "visit" ? <CalendarDays size={12} className="text-[#96525d]" /> : <Receipt size={12} className="text-black/40" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    {t.kind === "visit" ? (
                      <>
                        <p className="text-[13.5px] font-medium">{t.appt.service?.name} <span className="font-normal text-black/40">with {t.appt.staff?.name}</span></p>
                        <p className="mt-0.5 text-[11.5px] text-black/40">{fmtDate(t.date)} · {fmtTime(t.date)} · {inr(t.appt.price)}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-[13.5px] font-medium">Invoice {t.inv.number} <span className="font-normal text-black/40">· {t.inv.label}</span></p>
                        <p className="mt-0.5 text-[11.5px] text-black/40">{fmtDate(t.date)} · {inr(t.inv.total)} · paid {inr(t.inv.paidAmount)}</p>
                      </>
                    )}
                  </div>
                  <StatusBadge status={t.kind === "visit" ? t.appt.status : t.inv.status} />
                </div>
              ))}
              {timeline.length === 0 && <p className="py-10 text-center text-sm text-black/35">No history yet — book their first appointment.</p>}
            </div>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}
