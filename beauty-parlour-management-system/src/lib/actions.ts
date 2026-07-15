"use server";

import { db } from "@/db";
import { activities, appointments, customers, inventory, invoices, services, staff } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string, d = 0) => {
  const raw = fd.get(k);
  if (raw === null || raw === "") return d;
  const v = Number(raw);
  return Number.isFinite(v) ? v : d;
};

const refresh = (...paths: string[]) => {
  revalidatePath("/");
  paths.forEach((p) => revalidatePath(p));
};

const log = async (message: string, type = "info") => {
  await db.insert(activities).values({ message, type });
};

/* ---------------- Customers ---------------- */
export async function createCustomer(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  const bday = str(fd, "birthday");
  await db.insert(customers).values({
    name,
    phone: str(fd, "phone"),
    email: str(fd, "email") || null,
    gender: str(fd, "gender") || "female",
    birthday: bday ? bday.slice(5) : null,
    notes: str(fd, "notes"),
  });
  await log(`New customer onboarded — ${name}`, "customer");
  refresh("/customers", "/marketing");
}

export async function updateCustomerNotes(fd: FormData) {
  const id = num(fd, "id");
  await db.update(customers).set({ notes: str(fd, "notes") }).where(eq(customers.id, id));
  refresh("/customers", `/customers/${id}`);
}

/* ---------------- Appointments ---------------- */
export async function createAppointment(fd: FormData) {
  const [svc] = await db.select().from(services).where(eq(services.id, num(fd, "serviceId")));
  if (!svc) return;
  const startAt = new Date(`${str(fd, "date")}T${str(fd, "time") || "10:00"}:00`);
  const [c] = await db.select().from(customers).where(eq(customers.id, num(fd, "customerId")));
  await db.insert(appointments).values({
    customerId: num(fd, "customerId"),
    staffId: num(fd, "staffId"),
    serviceId: svc.id,
    startAt,
    notes: str(fd, "notes"),
    price: svc.price,
    status: "confirmed",
  });
  await log(`Appointment booked — ${c?.name ?? "Customer"} · ${svc.name}`, "appointment");
  refresh("/appointments");
}

export async function setAppointmentStatus(fd: FormData) {
  const id = num(fd, "id");
  const status = str(fd, "status");
  await db.update(appointments).set({ status }).where(eq(appointments.id, id));
  if (status === "cancelled") await log(`Appointment #${id} cancelled`, "appointment");
  refresh("/appointments");
}

export async function rescheduleAppointment(fd: FormData) {
  const id = num(fd, "id");
  const startAt = new Date(`${str(fd, "date")}T${str(fd, "time") || "10:00"}:00`);
  await db.update(appointments).set({ startAt, status: "confirmed" }).where(eq(appointments.id, id));
  await log(`Appointment #${id} rescheduled`, "appointment");
  refresh("/appointments");
}

export async function completeAppointment(fd: FormData) {
  const id = num(fd, "id");
  const [appt] = await db.select().from(appointments).where(eq(appointments.id, id));
  if (!appt || appt.status === "completed") return;
  await db.update(appointments).set({ status: "completed" }).where(eq(appointments.id, id));

  const [existing] = await db.select().from(invoices).where(eq(invoices.appointmentId, id));
  if (!existing) {
    const [svc] = await db.select().from(services).where(eq(services.id, appt.serviceId));
    const [c] = await db.select().from(customers).where(eq(customers.id, appt.customerId));
    const tax = Math.round((appt.price * 18) / 100);
    const [row] = await db.insert(invoices).values({
      customerId: appt.customerId, appointmentId: id, serviceId: appt.serviceId,
      label: svc?.name ?? "Service", qty: 1, amount: appt.price, discount: 0, gstRate: 18,
      tax, total: appt.price + tax, paidAmount: 0, status: "unpaid",
    }).returning({ id: invoices.id });
    await db.update(invoices).set({ number: `INV-${1000 + row.id}` }).where(eq(invoices.id, row.id));
    await db.update(customers).set({
      totalVisits: sql`${customers.totalVisits} + 1`,
      loyaltyPoints: sql`${customers.loyaltyPoints} + ${Math.floor(appt.price / 100)}`,
    }).where(eq(customers.id, appt.customerId));
    await log(`Invoice INV-${1000 + row.id} raised for ${c?.name ?? "customer"} — ₹${appt.price + tax}`, "invoice");
  }
  refresh("/appointments", "/billing");
}

/* ---------------- Billing ---------------- */
const payStatus = (paid: number, total: number) => (paid >= total ? "paid" : paid > 0 ? "partial" : "unpaid");

export async function createInvoice(fd: FormData) {
  const customerId = num(fd, "customerId");
  const serviceId = num(fd, "serviceId");
  const qty = Math.max(1, num(fd, "qty", 1));
  const discount = Math.max(0, num(fd, "discount"));
  const gstRate = num(fd, "gst", 18);
  let label = str(fd, "label");
  let base = num(fd, "amount");

  if (serviceId) {
    const [svc] = await db.select().from(services).where(eq(services.id, serviceId));
    if (svc) { label = svc.name; base = svc.price; }
  }
  if (!label || !customerId) return;

  const amount = base * qty;
  const taxable = Math.max(0, amount - discount);
  const tax = Math.round((taxable * gstRate) / 100);
  const total = taxable + tax;
  const mode = str(fd, "pay") || "none";
  const paidAmount = mode === "full" ? total : mode === "partial" ? Math.min(total, Math.max(0, num(fd, "paidAmount"))) : 0;
  const status = payStatus(paidAmount, total);

  const [row] = await db.insert(invoices).values({
    customerId, serviceId: serviceId || null, label, qty, amount, discount, gstRate, tax, total,
    paidAmount, method: str(fd, "method") || "upi", status, paidAt: status === "paid" ? new Date() : null,
  }).returning({ id: invoices.id });
  await db.update(invoices).set({ number: `INV-${1000 + row.id}` }).where(eq(invoices.id, row.id));

  if (paidAmount > 0) await creditCustomer(customerId, paidAmount);
  const [c] = await db.select().from(customers).where(eq(customers.id, customerId));
  await log(`Invoice INV-${1000 + row.id} created for ${c?.name ?? "customer"} — ₹${total} (${status})`, "invoice");
  refresh("/billing");
}

export async function addPayment(fd: FormData) {
  const id = num(fd, "id");
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, id));
  if (!inv) return;
  const paidAmount = Math.min(inv.total, inv.paidAmount + Math.max(0, num(fd, "amount")));
  const status = payStatus(paidAmount, inv.total);
  await db.update(invoices).set({
    paidAmount, status, method: str(fd, "method") || inv.method,
    paidAt: status === "paid" ? new Date() : inv.paidAt,
  }).where(eq(invoices.id, id));
  await creditCustomer(inv.customerId, paidAmount - inv.paidAmount);
  const [c] = await db.select().from(customers).where(eq(customers.id, inv.customerId));
  await log(`Payment ₹${paidAmount - inv.paidAmount} received on ${inv.number} from ${c?.name ?? "customer"}`, "invoice");
  refresh("/billing", "/customers");
}

async function creditCustomer(customerId: number, amount: number) {
  if (amount <= 0) return;
  await db.update(customers).set({
    lifetimeValue: sql`${customers.lifetimeValue} + ${amount}`,
    loyaltyPoints: sql`${customers.loyaltyPoints} + ${Math.floor(amount / 100)}`,
  }).where(eq(customers.id, customerId));
}

/* ---------------- Catalog ---------------- */
export async function createService(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  await db.insert(services).values({
    name, category: str(fd, "category") || "Custom", description: str(fd, "description"),
    price: Math.max(0, num(fd, "price")), durationMin: Math.max(15, num(fd, "durationMin", 60)),
  });
  await log(`Service added — ${name}`, "info");
  refresh("/services");
}

export async function toggleService(fd: FormData) {
  const id = num(fd, "id");
  const [svc] = await db.select().from(services).where(eq(services.id, id));
  if (!svc) return;
  await db.update(services).set({ active: !svc.active }).where(eq(services.id, id));
  refresh("/services");
}

export async function createStaff(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  await db.insert(staff).values({
    name, role: str(fd, "role") || "Stylist", phone: str(fd, "phone"),
    email: str(fd, "email") || null, specialties: str(fd, "specialties"),
    color: ["#B76E79", "#8A6FA8", "#C9973B", "#5B8C7B", "#7A8FB7"][num(fd, "color", 0)] ?? "#B76E79",
  });
  await log(`New team member joined — ${name}`, "info");
  refresh("/staff");
}

export async function toggleStaffStatus(fd: FormData) {
  const id = num(fd, "id");
  const [s] = await db.select().from(staff).where(eq(staff.id, id));
  if (!s) return;
  await db.update(staff).set({ status: s.status === "available" ? "on-leave" : "available" }).where(eq(staff.id, id));
  refresh("/staff");
}

/* ---------------- Inventory ---------------- */
export async function addProduct(fd: FormData) {
  const name = str(fd, "name");
  if (!name) return;
  await db.insert(inventory).values({
    name, category: str(fd, "category") || "Retail", supplier: str(fd, "supplier"),
    quantity: Math.max(0, num(fd, "quantity")), lowStockAt: Math.max(1, num(fd, "lowStockAt", 5)),
    unitCost: Math.max(0, num(fd, "unitCost")),
  });
  await log(`Product added to inventory — ${name}`, "inventory");
  refresh("/inventory");
}

export async function adjustStock(fd: FormData) {
  const id = num(fd, "id");
  const delta = num(fd, "delta");
  const [p] = await db.select().from(inventory).where(eq(inventory.id, id));
  if (!p) return;
  const quantity = Math.max(0, p.quantity + delta);
  await db.update(inventory).set({ quantity }).where(eq(inventory.id, id));
  if (quantity <= p.lowStockAt) await log(`Low stock alert — ${p.name} (${quantity} left)`, "inventory");
  refresh("/inventory");
}
