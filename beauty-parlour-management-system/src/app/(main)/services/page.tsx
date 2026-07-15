import { NewServiceDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Badge, Card, PageHeader } from "@/components/ui";
import { toggleService } from "@/lib/actions";
import { getServices } from "@/lib/queries";
import { inr } from "@/lib/utils";
import { Clock3, Plus, Power, Sparkles } from "lucide-react";

export const dynamic = "force-dynamic";

const CATEGORY_STYLE: Record<string, string> = {
  Hair: "#B76E79", "Skin & Facial": "#C9973B", Spa: "#5B8C7B", Makeup: "#8A6FA8", Nails: "#B0655F", Custom: "#7A8FB7",
};

export default async function ServicesPage() {
  const list = await getServices();
  const categories = [...new Set(list.map((s) => s.category))];

  return (
    <div>
      <PageHeader
        overline="Catalogue"
        title={<>Service <span className="rose-text italic">menu</span></>}
        sub={`${list.length} services across ${categories.length} categories.`}
        actions={<NewServiceDialog trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New service</button>} />}
      />

      <div className="space-y-8">
        {categories.map((cat, ci) => (
          <Reveal key={cat} delay={ci * 0.04}>
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg" style={{ background: `${CATEGORY_STYLE[cat] ?? "#888"}1a` }}>
                  <Sparkles size={12} style={{ color: CATEGORY_STYLE[cat] ?? "#888" }} />
                </span>
                <h2 className="font-display text-lg font-medium tracking-tight">{cat}</h2>
                <span className="text-xs text-black/30">{list.filter((s) => s.category === cat).length} services</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.filter((s) => s.category === cat).map((s) => (
                  <Card key={s.id} className={`card-hover flex flex-col p-5 ${!s.active ? "opacity-50" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14.5px] font-medium leading-snug">{s.name}</p>
                      <form action={toggleService}>
                        <input type="hidden" name="id" value={s.id} />
                        <button className="icon-btn" title={s.active ? "Disable" : "Enable"}>
                          <Power size={13} className={s.active ? "text-emerald-600" : "text-black/30"} />
                        </button>
                      </form>
                    </div>
                    {s.description && <p className="mt-1 flex-1 text-xs leading-relaxed text-black/40">{s.description}</p>}
                    <div className="mt-4 flex items-center justify-between border-t border-black/[0.05] pt-3">
                      <Badge tone={s.active ? "rose" : "gray"}><Clock3 size={10} /> {s.durationMin} min</Badge>
                      <span className="font-display text-lg font-medium">{inr(s.price)}</span>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
