/**
 * Demo seed — run with:  npx tsx --env-file=.env src/db/seed.ts
 * Generates a living 3-week window of salon data around "today".
 */
import { db } from "./index";
import { activities, appointments, customers, inventory, invoices, services, staff } from "./schema";
import { eq, sql } from "drizzle-orm";

// deterministic PRNG for stable demo data
let s = 42;
const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));

async function main() {
  console.log("Resetting tables…");
  await db.execute(sql`TRUNCATE invoices, appointments, activities, inventory, services, staff, customers RESTART IDENTITY CASCADE`);

  console.log("Seeding services…");
  const svcData: [string, string, number, number, string][] = [
    ["Haircut & Finish", "Hair", 899, 60, "Consult, precision cut and blow-dry finish."],
    ["Hair Spa Ritual", "Hair", 1499, 75, "Deep-conditioning ritual with scalp massage."],
    ["Keratin Smoothening", "Hair", 3499, 150, "Frizz-control keratin therapy, lasts 12 weeks."],
    ["Global Colour", "Hair", 4999, 180, "Full-head colour with ammonia-free palette."],
    ["Balayage Artistry", "Hair", 6499, 210, "Hand-painted dimensional balayage."],
    ["Express Clean-Up", "Skin & Facial", 999, 40, "Quick glow clean-up for a fresh reset."],
    ["Signature Facial", "Skin & Facial", 1799, 60, "Classic European facial with lymphatic massage."],
    ["HydraGlow Facial", "Skin & Facial", 2499, 75, "9-step hydra-dermabrasion glow therapy."],
    ["Anti-Tan Ritual", "Skin & Facial", 1299, 50, "De-tan pack with brightening actives."],
    ["Aromatherapy Spa", "Spa", 2999, 90, "Full-body aromatherapy with essential oils."],
    ["Deep Tissue — 60", "Spa", 2799, 60, "Therapeutic deep tissue pressure therapy."],
    ["Rose Body Polish", "Spa", 3499, 90, "Rose & sugar exfoliation with milk wrap."],
    ["Party Makeup", "Makeup", 3499, 75, "Long-wear evening glam with lashes."],
    ["HD Signature Makeup", "Makeup", 5999, 90, "High-definition camera-ready artistry."],
    ["Royal Bridal Makeup", "Makeup", 14999, 180, "Complete bridal transformation with trials."],
    ["Gel Manicure", "Nails", 699, 45, "Shape, cuticle care and gel polish."],
    ["Spa Pedicure", "Nails", 899, 60, "Marine spa pedicure with callus therapy."],
  ];
  await db.insert(services).values(
    svcData.map(([name, category, price, durationMin, description]) => ({ name, category, price, durationMin, description })),
  );

  console.log("Seeding staff…");
  const staffData: [string, string, string, string, string][] = [
    ["Ananya Sharma", "Creative Director", "9820011223", "#B76E79", "Balayage, Keratin, Styling"],
    ["Priya Kapoor", "Senior Makeup Artist", "9820033445", "#8A6FA8", "Bridal, HD Makeup"],
    ["Rahul Verma", "Hair Specialist", "9820055667", "#C9973B", "Colour, Cuts"],
    ["Sana Sheikh", "Esthetician", "9820077889", "#5B8C7B", "Facials, HydraGlow"],
    ["Vikram Nair", "Spa Therapist", "9820099001", "#7A8FB7", "Deep Tissue, Aromatherapy"],
    ["Meera Joshi", "Nail Artist", "9820022114", "#B0655F", "Gel, Nail Art"],
  ];
  await db.insert(staff).values(staffData.map(([name, role, phone, color, specialties]) => ({ name, role, phone, color, specialties, email: `${name.split(" ")[0].toLowerCase()}@lumiere.in` })));

  console.log("Seeding customers…");
  const names = [
    ["Aishwarya Rao", "9876543210", "03-14"], ["Kavya Iyer", "9876501234", "11-02"], ["Nandini Menon", "9876512345", "07-22"],
    ["Riya Malhotra", "9865321098", "01-30"], ["Simran Kaur", "9865432109", "12-09"], ["Zoya Khan", "9865543210", "05-18"],
    ["Ishita Bose", "9865654321", "02-25"], ["Tanvi Desai", "9865765432", "09-11"], ["Alisha D'Souza", "9865876543", "06-05"],
    ["Pooja Hegde", "9865987654", "04-19"], ["Shruti Nair", "9865098765", "10-27"], ["Divya Pillai", "9865190876", "08-15"],
    ["Meghna Kulkarni", "9865210987", "03-08"], ["Ananya Reddy", "9865321987", "12-24"],
  ] as const;
  const thisMonth = String(new Date().getMonth() + 1).padStart(2, "0");
  await db.insert(customers).values(names.map(([name, phone, bd], i) => ({
    name, phone, email: `${name.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "")}@gmail.com`,
    birthday: i < 3 ? `${thisMonth}-${String(int(2, 26)).padStart(2, "0")}` : bd,
    gender: "female",
    notes: pick(["Prefers quiet appointments.", "Allergic to ammonia colours.", "VIP — bridal party of 6 next season.", "Loves rose fragrances.", "Prefers Ananya for colour.", "Referred by a friend.", "Sensitive skin — patch test first.", ""]),
    createdAt: new Date(Date.now() - int(20, 400) * 86400000),
  })));

  console.log("Seeding inventory…");
  const invData: [string, string, string, number, number, number][] = [
    ["Kérastase Chronologiste Shampoo", "Hair Care", "BeautyDistributors Co.", 14, 8, 1250],
    ["L'Oréal Majirel Colour Tubes", "Colour", "ProColour Supply", 42, 15, 380],
    ["Keratin Straightening Complex", "Hair Care", "BeautyDistributors Co.", 6, 8, 2100],
    ["O3+ Brightening Facial Kit", "Facial", "GlowLine Traders", 9, 6, 1450],
    ["Hydra Glow Serum Concentrate", "Facial", "GlowLine Traders", 4, 6, 890],
    ["Rose & Sugar Body Scrub", "Spa", "NatureEssence", 18, 8, 640],
    ["Aromatherapy Oil Blend", "Spa", "NatureEssence", 3, 6, 720],
    ["OPI Gel Lacquer Set", "Nails", "NailBar Wholesale", 25, 10, 540],
    ["MAC Studio Fix Palette", "Makeup", "GlamStock India", 11, 5, 2600],
    ["Disposable Spa Linen Kit", "Consumables", "MedStyle Supply", 60, 20, 95],
  ];
  await db.insert(inventory).values(invData.map(([name, category, supplier, quantity, lowStockAt, unitCost]) => ({ name, category, supplier, quantity, lowStockAt, unitCost })));

  console.log("Seeding appointments & invoices…");
  const now = new Date();
  let invCount = 0;
  const acts: { message: string; type: string; createdAt: Date }[] = [];

  for (let dayOffset = -13; dayOffset <= 6; dayOffset++) {
    const day = new Date(now); day.setDate(now.getDate() + dayOffset); day.setHours(0, 0, 0, 0);
    const perDay = dayOffset === 0 ? int(5, 7) : int(2, 6);
    for (let i = 0; i < perDay; i++) {
      const customerId = int(1, names.length);
      const staffId = int(1, staffData.length);
      const serviceId = int(1, svcData.length);
      const price = svcData[serviceId - 1][2];
      const startAt = new Date(day); startAt.setHours(int(10, 19), pick([0, 15, 30, 45]), 0, 0);

      let status = "booked";
      if (dayOffset < 0) status = rand() < 0.86 ? "completed" : rand() < 0.6 ? "cancelled" : "no-show";
      else if (dayOffset === 0) status = startAt < now ? "completed" : pick(["confirmed", "confirmed", "booked"]);
      else status = pick(["confirmed", "booked", "booked"]);

      const [appt] = await db.insert(appointments).values({ customerId, staffId, serviceId, startAt, status, price, createdAt: new Date(startAt.getTime() - 86400000 * int(1, 3)) }).returning();

      if (status === "completed") {
        invCount++;
        const tax = Math.round((price * 18) / 100);
        const total = price + tax;
        const roll = rand();
        const paidAmount = roll < 0.82 ? total : roll < 0.93 ? Math.round(total * pick([0.4, 0.5, 0.6])) : 0;
        const pstatus = paidAmount >= total ? "paid" : paidAmount > 0 ? "partial" : "unpaid";
        await db.insert(invoices).values({
          number: `INV-${1000 + invCount}`, customerId, appointmentId: appt.id, serviceId,
          label: svcData[serviceId - 1][0], qty: 1, amount: price, discount: 0, gstRate: 18, tax, total,
          paidAmount, method: pick(["upi", "upi", "card", "cash"]), status: pstatus,
          createdAt: new Date(startAt.getTime() + 3600000), paidAt: pstatus === "paid" ? new Date(startAt.getTime() + 3600000) : null,
        });
      }
    }
  }

  // per-customer SQL above needs the where clause — fix by re-applying with explicit update loop
  console.log("Recomputing customer aggregates…");
  const appts = await db.select().from(appointments);
  const invs = await db.select().from(invoices);
  const custRows = await db.select().from(customers);
  for (const c of custRows) {
    const visits = appts.filter((a) => a.customerId === c.id && a.status === "completed").length;
    const value = invs.filter((i) => i.customerId === c.id).reduce((s2, i) => s2 + i.paidAmount, 0);
    await db.update(customers).set({ totalVisits: visits, lifetimeValue: value, loyaltyPoints: Math.floor(value / 100) }).where(eq(customers.id, c.id));
  }

  console.log("Seeding activities…");
  acts.push(
    { message: "HydraGlow Facial completed — payment of ₹2,949 collected via UPI", type: "invoice", createdAt: new Date(now.getTime() - 2 * 3600000) },
    { message: "Appointment booked — Kavya Iyer · Balayage Artistry", type: "appointment", createdAt: new Date(now.getTime() - 5 * 3600000) },
    { message: "Low stock alert — Aromatherapy Oil Blend (3 left)", type: "inventory", createdAt: new Date(now.getTime() - 8 * 3600000) },
    { message: "New customer onboarded — Ananya Reddy", type: "customer", createdAt: new Date(now.getTime() - 26 * 3600000) },
    { message: "Invoice INV-1042 marked as paid", type: "invoice", createdAt: new Date(now.getTime() - 28 * 3600000) },
    { message: "Royal Bridal Makeup reserved for Saturday — Priya Kapoor assigned", type: "appointment", createdAt: new Date(now.getTime() - 30 * 3600000) },
    { message: "Birthday campaign sent to 3 customers", type: "info", createdAt: new Date(now.getTime() - 50 * 3600000) },
    { message: "Stock adjusted — L'Oréal Majirel Colour Tubes (+24)", type: "inventory", createdAt: new Date(now.getTime() - 54 * 3600000) },
    { message: "Weekly revenue crossed ₹85,000 · new studio record", type: "info", createdAt: new Date(now.getTime() - 70 * 3600000) },
  );
  await db.insert(activities).values(acts);

  console.log("✓ Seed complete:", custRows.length, "customers,", appts.length, "appointments,", invs.length, "invoices");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
