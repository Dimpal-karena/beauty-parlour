import { NewInvoiceDialog, PaymentDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Card, EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { getBilling } from "@/lib/queries";
import { cx, fmtDate, inr } from "@/lib/utils";
import { FileText, HandCoins, Plus, Receipt, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const FILTERS = ["all", "unpaid", "partial", "paid"] as const;

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter = "all" } = await searchParams;
  const { invoices, collected, outstanding, services, customers } = await getBilling();
  const list = filter === "all" ? invoices : invoices.filter((i) => i.status === filter);
  const partialCount = invoices.filter((i) => i.status === "partial").length;

  return (
    <div>
      <PageHeader
        overline="Finance"
        title={<>Billing & <span className="rose-text italic">invoicing</span></>}
        sub="GST-ready invoices with UPI, card and cash collections."
        actions={<NewInvoiceDialog customers={customers} services={services} trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New invoice</button>} />}
      />

      <Reveal>
        <div className="mb-5 grid grid-cols-3 gap-4">
          <Card className="p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700"><TrendingUp size={15} /></span>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">Collected</p>
            <p className="font-display text-2xl font-medium">{inr(collected)}</p>
          </Card>
          <Card className="p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b76e79]/10 text-[#96525d]"><Wallet size={15} /></span>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">Outstanding</p>
            <p className="font-display text-2xl font-medium text-[#b34040]">{inr(outstanding)}</p>
          </Card>
          <Card className="p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700"><HandCoins size={15} /></span>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-black/40">Partial</p>
            <p className="font-display text-2xl font-medium">{partialCount}</p>
          </Card>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="mb-4 flex gap-1.5">
          {FILTERS.map((f) => (
            <Link key={f} href={f === "all" ? "/billing" : `/billing?filter=${f}`}
              className={cx("rounded-full px-4 py-1.5 text-[12.5px] font-medium capitalize transition-colors", f === filter ? "bg-[#171313] text-white" : "bg-white text-black/55 hover:text-black border border-black/[0.07]")}>
              {f}
            </Link>
          ))}
        </div>

        <Card className="overflow-x-auto">
          <table className="tbl min-w-[720px]">
            <thead><tr><th>Invoice</th><th>Customer</th><th>Item</th><th>Date</th><th className="text-right">Total</th><th className="text-right">Balance</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id}>
                  <td className="font-medium">{i.number}<span className="ml-1.5 text-[10px] uppercase tracking-wider text-black/30">{i.method}</span></td>
                  <td><Link href={`/customers/${i.customerId}`} className="hover:text-[#96525d]">{i.customer?.name ?? "—"}</Link></td>
                  <td className="text-black/50">{i.label}{i.qty > 1 ? ` ×${i.qty}` : ""}</td>
                  <td className="text-black/45">{fmtDate(i.createdAt)}</td>
                  <td className="text-right font-semibold tabular-nums">{inr(i.total)}</td>
                  <td className={cx("text-right font-semibold tabular-nums", i.total - i.paidAmount > 0 ? "text-[#b34040]" : "text-emerald-700")}>
                    {i.total - i.paidAmount > 0 ? inr(i.total - i.paidAmount) : "—"}
                  </td>
                  <td><StatusBadge status={i.status} /></td>
                  <td>
                    <div className="flex items-center justify-end gap-1.5">
                      {i.status !== "paid" && (
                        <PaymentDialog id={i.id} due={i.total - i.paidAmount} trigger={
                          <button type="button" className="btn btn-rose btn-xs">Collect</button>
                        } />
                      )}
                      <Link href={`/print/invoice/${i.id}`} target="_blank" className="icon-btn" title="Print GST invoice"><FileText size={13.5} /></Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <EmptyState icon={Receipt} title={`No ${filter === "all" ? "" : filter} invoices`} sub="Complete an appointment or create one manually." />}
        </Card>
      </Reveal>
    </div>
  );
}
