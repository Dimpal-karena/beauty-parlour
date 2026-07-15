import { NewCustomerDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Avatar, Badge, PageHeader } from "@/components/ui";
import { getCustomers } from "@/lib/queries";
import { fmtDate, inr, loyaltyTier } from "@/lib/utils";
import { Crown, Plus, Search } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

const TIER_TONE = { Platinum: "dark", Gold: "amber", Silver: "gray", Member: "rose" } as const;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const all = await getCustomers();
  const query = (q ?? "").toLowerCase();
  const list = query ? all.filter((c) => c.name.toLowerCase().includes(query) || c.phone.includes(query)) : all;

  return (
    <div>
      <PageHeader
        overline="Clientele"
        title={<>Customer <span className="rose-text italic">atelier</span></>}
        sub={`${all.length} profiles · loyalty, visit history and dues in one place.`}
        actions={<NewCustomerDialog trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New customer</button>} />}
      />

      <Reveal>
        <form className="relative mb-6">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-black/30" />
          <input name="q" defaultValue={q ?? ""} placeholder="Search by name or phone…" className="field py-2.5 pl-10" />
        </form>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c, i) => (
          <Reveal key={c.id} delay={Math.min(i * 0.03, 0.3)}>
            <Link href={`/customers/${c.id}`} className="card card-hover block p-5">
              <div className="flex items-start justify-between">
                <Avatar name={c.name} id={c.id} size={42} />
                <Badge tone={TIER_TONE[loyaltyTier(c.loyaltyPoints)] as "gray"}>
                  <Crown size={10} /> {loyaltyTier(c.loyaltyPoints)}
                </Badge>
              </div>
              <p className="mt-3 text-[15px] font-medium">{c.name}</p>
              <p className="text-xs text-black/40">{c.phone}</p>
              <div className="mt-4 flex items-center justify-between border-t border-black/[0.05] pt-3 text-[11.5px]">
                <span className="text-black/45">{c.totalVisits} visits</span>
                <span className="font-semibold text-black/70">{inr(c.lifetimeValue)}</span>
                {c.due > 0
                  ? <span className="font-semibold text-[#b34040]">{inr(c.due)} due</span>
                  : <span className="text-black/35">{c.lastVisit ? fmtDate(c.lastVisit) : "new"}</span>}
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      {list.length === 0 && <p className="py-16 text-center text-sm text-black/35">No customers match “{q}”.</p>}
    </div>
  );
}
