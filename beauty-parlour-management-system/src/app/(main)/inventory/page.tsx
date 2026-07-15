import { NewProductDialog } from "@/components/forms";
import { Reveal } from "@/components/motion";
import { Badge, Bar, Card, EmptyState, PageHeader } from "@/components/ui";
import { adjustStock } from "@/lib/actions";
import { getInventory } from "@/lib/queries";
import { inr } from "@/lib/utils";
import { AlertTriangle, Minus, Package, Plus, Truck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const { rows, low, value } = await getInventory();
  const maxQty = Math.max(1, ...rows.map((r) => r.quantity));

  return (
    <div>
      <PageHeader
        overline="Backbar"
        title={<>Inventory <span className="rose-text italic">vault</span></>}
        sub={`${rows.length} products · stock value ${inr(value)}.`}
        actions={<NewProductDialog trigger={<button type="button" className="btn btn-dark"><Plus size={15} /> New product</button>} />}
      />

      {low > 0 && (
        <Reveal>
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5">
            <AlertTriangle size={16} className="shrink-0 text-amber-600" />
            <p className="text-[13px] text-amber-800"><strong>{low} product{low > 1 ? "s" : ""}</strong> at or below reorder level — restock before the weekend rush.</p>
          </div>
        </Reveal>
      )}

      <Reveal delay={0.05}>
        <Card className="overflow-x-auto">
          <table className="tbl min-w-[760px]">
            <thead><tr><th>Product</th><th>Category</th><th>Supplier</th><th className="w-[180px]">Stock</th><th className="text-right">Unit cost</th><th className="text-right">Adjust</th></tr></thead>
            <tbody>
              {rows.map((p) => {
                const isLow = p.quantity <= p.lowStockAt;
                return (
                  <tr key={p.id}>
                    <td>
                      <p className="font-medium">{p.name}</p>
                      {isLow && <Badge tone="amber" className="mt-1"><AlertTriangle size={9} /> low stock</Badge>}
                    </td>
                    <td className="text-black/50">{p.category}</td>
                    <td><span className="flex items-center gap-1.5 text-black/50"><Truck size={12} className="text-black/25" /> {p.supplier || "—"}</span></td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1"><Bar value={p.quantity} max={maxQty} color={isLow ? "#d97706" : "#B76E79"} /></div>
                        <span className="w-8 text-right text-[12px] font-semibold tabular-nums text-black/60">{p.quantity}</span>
                      </div>
                    </td>
                    <td className="text-right tabular-nums text-black/60">{inr(p.unitCost)}</td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <form action={adjustStock}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="delta" value={-1} />
                          <button className="icon-btn" title="Use one"><Minus size={13} /></button>
                        </form>
                        <form action={adjustStock}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="delta" value={5} />
                          <button className="icon-btn rose" title="Restock +5"><Plus size={13} /></button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <EmptyState icon={Package} title="Inventory is empty" sub="Add your first product to start tracking." />}
        </Card>
      </Reveal>
    </div>
  );
}
