import { Reveal } from "@/components/motion";
import { Avatar, Badge, Card, PageHeader } from "@/components/ui";
import { getMarketing } from "@/lib/queries";
import { daysAgo, waLink } from "@/lib/utils";
import { Cake, Gift, HeartHandshake, MessageCircle, Send, UserX } from "lucide-react";

export const dynamic = "force-dynamic";

const AUDIENCES = { all: "All customers", birthdays: "This month's birthdays", inactive: "Inactive 45+ days" } as const;

const OFFERS = [
  { title: "Rose Gold Week", desc: "Flat 20% off all facials & spa rituals", tag: "Mon–Thu", gradient: "from-[#b76e79] to-[#8a4a54]" },
  { title: "Bridal Season", desc: "Complimentary trial with every bridal booking", tag: "Limited", gradient: "from-[#171313] to-[#3a2c2f]" },
  { title: "Refer & Glow", desc: "₹500 credit for every friend you bring in", tag: "Always on", gradient: "from-[#c9973b] to-[#96702a]" },
];

export default async function MarketingPage({ searchParams }: { searchParams: Promise<{ audience?: string; message?: string }> }) {
  const { audience = "all", message } = await searchParams;
  const { customers, birthdays, inactive, month } = await getMarketing();

  const audienceList = audience === "birthdays" ? birthdays : audience === "inactive" ? inactive : customers;
  const template = message || `Hi {name}! LUMIÈRE Studio misses you — enjoy 20% off your next visit this week. Reply YES to book.`;

  return (
    <div>
      <PageHeader
        overline="Growth"
        title={<>Marketing <span className="rose-text italic">salon</span></>}
        sub="Birthday wishes, WhatsApp campaigns and win-back journeys — zero API keys needed."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Birthdays */}
        <Reveal>
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b76e79]/10"><Cake size={15} className="text-[#96525d]" /></span>
              <div>
                <h2 className="font-display text-lg font-medium">Birthdays in {month}</h2>
                <p className="text-xs text-black/40">{birthdays.length} celebration{birthdays.length === 1 ? "" : "s"} this month</p>
              </div>
            </div>
            <div className="space-y-3">
              {birthdays.map((c) => (
                <div key={c.id} className="flex items-center gap-3">
                  <Avatar name={c.name} id={c.id} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium">{c.name}</p>
                    <p className="text-[11px] text-black/40">Turns a year lovelier on {c.birthday?.split("-").reverse().join("/")}</p>
                  </div>
                  <a className="btn btn-soft btn-xs" target="_blank" rel="noreferrer"
                    href={waLink(c.phone, `Happy Birthday, ${c.name.split(" ")[0]}! 🎂 The LUMIÈRE family wishes you a gorgeous year ahead. Enjoy a complimentary add-on with any service this month.`)}>
                    <MessageCircle size={12} /> Wish
                  </a>
                </div>
              ))}
              {birthdays.length === 0 && <p className="py-6 text-center text-sm text-black/35">No birthdays this month.</p>}
            </div>
          </Card>
        </Reveal>

        {/* Offers */}
        <Reveal delay={0.05}>
          <Card className="flex flex-col p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b76e79]/10"><Gift size={15} className="text-[#96525d]" /></span>
              <div>
                <h2 className="font-display text-lg font-medium">Active offers</h2>
                <p className="text-xs text-black/40">Curated promotions, ready to broadcast</p>
              </div>
            </div>
            <div className="flex-1 space-y-3">
              {OFFERS.map((o) => (
                <div key={o.title} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${o.gradient} p-5 text-white`}>
                  <Badge tone="dark" className="absolute right-4 top-4 bg-white/15 text-white">{o.tag}</Badge>
                  <p className="font-display text-lg font-medium">{o.title}</p>
                  <p className="mt-1 max-w-[75%] text-[12.5px] text-white/70">{o.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </Reveal>
      </div>

      {/* Campaign composer */}
      <Reveal delay={0.1}>
        <Card className="mt-6 p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/10"><Send size={15} className="text-emerald-700" /></span>
            <div>
              <h2 className="font-display text-lg font-medium">WhatsApp campaign composer</h2>
              <p className="text-xs text-black/40">Personalize with {"{name}"} — each message opens in WhatsApp</p>
            </div>
          </div>
          <form className="grid gap-3.5 lg:grid-cols-[220px_1fr_auto]">
            <select name="audience" className="field" defaultValue={audience}>
              {Object.entries(AUDIENCES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input name="message" className="field" defaultValue={template} />
            <button className="btn btn-dark">Preview audience</button>
          </form>
          <div className="mt-5 divide-y divide-black/[0.05]">
            {audienceList.slice(0, 12).map((c) => (
              <div key={c.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={c.name} id={c.id} size={30} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium">{c.name}</p>
                  <p className="truncate text-[11px] text-black/35">{template.replaceAll("{name}", c.name.split(" ")[0])}</p>
                </div>
                <a className="btn btn-ghost btn-xs shrink-0" target="_blank" rel="noreferrer"
                  href={waLink(c.phone, template.replaceAll("{name}", c.name.split(" ")[0]))}>
                  <MessageCircle size={12} className="text-emerald-600" /> Send
                </a>
              </div>
            ))}
            {audienceList.length === 0 && <p className="py-6 text-center text-sm text-black/35">This audience is empty.</p>}
          </div>
          {audienceList.length > 0 && <p className="mt-3 text-[11.5px] text-black/35">Showing {Math.min(12, audienceList.length)} of {audienceList.length} matching customers.</p>}
        </Card>
      </Reveal>

      {/* Reactivation */}
      <Reveal delay={0.12}>
        <Card className="mt-6 p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#b76e79]/10"><HeartHandshake size={15} className="text-[#96525d]" /></span>
            <div>
              <h2 className="font-display text-lg font-medium">Win-back · inactive 45+ days</h2>
              <p className="text-xs text-black/40">{inactive.length} customers drifting away</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inactive.slice(0, 6).map((c) => (
              <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-black/[0.06] p-4">
                <Avatar name={c.name} id={c.id} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium">{c.name}</p>
                  <p className="flex items-center gap-1 text-[11px] text-black/40">
                    <UserX size={10} /> {c.lastVisit ? `${Math.floor((Date.now() - c.lastVisit.getTime()) / 86400000)} days ago` : "never visited"}
                  </p>
                </div>
                <a className="btn btn-soft btn-xs shrink-0" target="_blank" rel="noreferrer"
                  href={waLink(c.phone, `We miss you, ${c.name.split(" ")[0]}! It's been a while since your last visit to LUMIÈRE. Here's 15% off to welcome you back — valid this week only.`)}>
                  <MessageCircle size={12} /> Nudge
                </a>
              </div>
            ))}
            {inactive.length === 0 && <p className="col-span-full py-6 text-center text-sm text-black/35">Everyone's engaged — no win-backs needed.</p>}
          </div>
        </Card>
      </Reveal>
    </div>
  );
}
