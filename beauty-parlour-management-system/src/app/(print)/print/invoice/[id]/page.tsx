import { PrintButton } from "@/components/print-button";
import { getInvoice } from "@/lib/queries";
import { fmtDate, inr } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function PrintInvoice({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = await getInvoice(Number(id));
  if (!inv) notFound();

  const taxable = inv.amount - inv.discount;
  const half = Math.round(inv.tax / 2);

  return (
    <div className="min-h-screen bg-[#faf8f6] py-10 print:bg-white print:py-0">
      <PrintButton />
      <div className="mx-auto max-w-[760px] bg-white p-10 shadow-[0_20px_60px_-30px_rgba(0,0,0,.25)] print:shadow-none sm:p-14">
        {/* Letterhead */}
        <div className="flex items-start justify-between border-b-2 border-[#171313] pb-7">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#e8b4b8] via-[#b76e79] to-[#8a4a54] text-white">
              <Sparkles size={20} strokeWidth={1.6} />
            </span>
            <div>
              <p className="font-display text-[26px] font-medium tracking-[0.06em]">LUMIÈRE</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/40">Beauty Studio & Spa</p>
            </div>
          </div>
          <div className="text-right text-[12px] leading-relaxed text-black/50">
            <p>2nd Floor, Rosewood Court, Linking Road</p>
            <p>Bandra West, Mumbai 400050</p>
            <p>GSTIN: 27AABCL1234F1Z5 · +91 98200 00000</p>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-start justify-between py-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35">Billed to</p>
            <p className="font-display mt-1 text-lg font-medium">{inv.customer?.name}</p>
            <p className="text-[12.5px] text-black/50">{inv.customer?.phone}{inv.customer?.email ? ` · ${inv.customer.email}` : ""}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35">Tax invoice</p>
            <p className="font-display mt-1 text-lg font-medium text-[#96525d]">{inv.number}</p>
            <p className="text-[12.5px] text-black/50">{fmtDate(inv.createdAt)} · {inv.method.toUpperCase()}</p>
          </div>
        </div>

        {/* Items */}
        <table className="tbl">
          <thead>
            <tr className="border-y border-black/10"><th>#</th><th>Service</th><th className="text-right">Rate</th><th className="text-right">Qty</th><th className="text-right">Amount</th></tr>
          </thead>
          <tbody>
            <tr>
              <td className="text-black/40">1</td>
              <td className="font-medium">{inv.label}{inv.service ? <span className="ml-2 text-[11px] text-black/35">{inv.service.durationMin} min session</span> : null}</td>
              <td className="text-right tabular-nums">{inr(inv.amount / inv.qty)}</td>
              <td className="text-right tabular-nums">{inv.qty}</td>
              <td className="text-right font-medium tabular-nums">{inr(inv.amount)}</td>
            </tr>
          </tbody>
        </table>

        {/* Totals */}
        <div className="mt-7 flex justify-end">
          <div className="w-full max-w-[280px] space-y-2 text-[13px]">
            <div className="flex justify-between text-black/55"><span>Subtotal</span><span className="tabular-nums">{inr(inv.amount)}</span></div>
            {inv.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span className="tabular-nums">− {inr(inv.discount)}</span></div>}
            <div className="flex justify-between text-black/55"><span>Taxable value</span><span className="tabular-nums">{inr(taxable)}</span></div>
            <div className="flex justify-between text-black/55"><span>CGST @ {inv.gstRate / 2}%</span><span className="tabular-nums">{inr(half)}</span></div>
            <div className="flex justify-between text-black/55"><span>SGST @ {inv.gstRate / 2}%</span><span className="tabular-nums">{inr(inv.tax - half)}</span></div>
            <div className="mt-2 flex justify-between border-t-2 border-[#171313] pt-3 text-[15px] font-semibold"><span>Grand total</span><span className="tabular-nums">{inr(inv.total)}</span></div>
            <div className="flex justify-between text-black/55"><span>Paid ({inv.method.toUpperCase()})</span><span className="tabular-nums">{inr(inv.paidAmount)}</span></div>
            <div className={`flex justify-between font-semibold ${inv.total - inv.paidAmount > 0 ? "text-[#b34040]" : "text-emerald-700"}`}>
              <span>Balance</span><span className="tabular-nums">{inr(inv.total - inv.paidAmount)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 flex items-end justify-between border-t border-black/10 pt-6">
          <div className="text-[11px] leading-relaxed text-black/40">
            <p>· Services once rendered are non-refundable.</p>
            <p>· This is a computer generated invoice.</p>
          </div>
          <div className="text-right">
            <p className="font-display text-lg italic text-[#96525d]">Thank you for glowing with us.</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-black/30">LUMIÈRE · EST. 2021</p>
          </div>
        </div>
      </div>
    </div>
  );
}
