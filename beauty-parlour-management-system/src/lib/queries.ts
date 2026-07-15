import { db } from "@/db";
import {
  activities, appointments, customers, invoices, inventory, services, staff,
  type Appointment, type Customer, type Invoice, type Service, type Staff,
} from "@/db/schema";
import { and, asc, desc, eq, gte, lt } from "drizzle-orm";
import { daysAgo, monthLabel, startOfDay, toISODate } from "./utils";

export type FullAppt = Appointment & { customer?: Customer; staff?: Staff; service?: Service };
export type FullInvoice = Invoice & { customer?: Customer };

export async function loadMaps() {
  const [cs, ss, sv] = await Promise.all([
    db.select().from(customers),
    db.select().from(staff),
    db.select().from(services),
  ]);
  return {
    customers: new Map(cs.map((c) => [c.id, c])),
    staff: new Map(ss.map((s) => [s.id, s])),
    services: new Map(sv.map((s) => [s.id, s])),
  };
}
type Maps = Awaited<ReturnType<typeof loadMaps>>;

export const enrichAppt = (a: Appointment, m: Maps): FullAppt => ({
  ...a, customer: m.customers.get(a.customerId), staff: m.staff.get(a.staffId), service: m.services.get(a.serviceId),
});
const enrichInv = (i: Invoice, m: Maps): FullInvoice => ({ ...i, customer: m.customers.get(i.customerId) });

/* ---------------- Dashboard ---------------- */
export async function getDashboard() {
  const m = await loadMaps();
  const today = startOfDay();
  const tomorrow = new Date(today.getTime() + 86400000);
  const fourteen = startOfDay(daysAgo(13));
  const weekAgo = startOfDay(daysAgo(7));

  const [todayAppts, recentActs, recentInvoices, pendingRows, weekAppts, allAppts] = await Promise.all([
    db.select().from(appointments).where(and(gte(appointments.startAt, today), lt(appointments.startAt, tomorrow))).orderBy(asc(appointments.startAt)),
    db.select().from(activities).orderBy(desc(activities.createdAt)).limit(9),
    db.select().from(invoices).where(gte(invoices.createdAt, fourteen)),
    db.select().from(invoices).where(eq(invoices.status, "unpaid")).orderBy(desc(invoices.createdAt)),
    db.select().from(appointments).where(and(gte(appointments.startAt, weekAgo), eq(appointments.status, "completed"))),
    db.select().from(appointments),
  ]);

  const partialRows = (await db.select().from(invoices).where(eq(invoices.status, "partial"))).concat();
  const outstanding = [...pendingRows, ...partialRows].reduce((s, i) => s + (i.total - i.paidAmount), 0);
  const todayInvoices = recentInvoices.filter((i) => new Date(i.createdAt) >= today);
  const revenueToday = todayInvoices.reduce((s, i) => s + i.paidAmount, 0);
  const customersToday = new Set(todayAppts.map((a) => a.customerId)).size;

  // 14-day revenue series (collected)
  const byDay = new Map<string, number>();
  for (let d = 0; d < 14; d++) byDay.set(toISODate(new Date(fourteen.getTime() + d * 86400000)), 0);
  for (const inv of recentInvoices) {
    const k = toISODate(new Date(inv.createdAt));
    byDay.set(k, (byDay.get(k) ?? 0) + inv.paidAmount);
  }
  const revenueSeries = [...byDay.entries()].map(([k, v]) => ({
    name: new Date(k).toLocaleDateString("en-IN", { day: "numeric", month: "short" }), total: v,
  }));

  // popular services
  const svcCount = new Map<number, number>();
  for (const a of allAppts) svcCount.set(a.serviceId, (svcCount.get(a.serviceId) ?? 0) + 1);
  const popular = [...svcCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, count]) => ({ id, count, name: m.services.get(id)?.name ?? "Service", category: m.services.get(id)?.category ?? "" }));

  // staff performance (last 7 days)
  const staffPerf = [...m.staff.values()].filter((s) => s.active).map((s) => {
    const mine = weekAppts.filter((a) => a.staffId === s.id);
    return { id: s.id, name: s.name, role: s.role, color: s.color, visits: mine.length, revenue: mine.reduce((sum, a) => sum + a.price, 0) };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const pendingTop = [...pendingRows, ...partialRows].sort((a, b) => (b.total - b.paidAmount) - (a.total - a.paidAmount)).slice(0, 5).map((i) => enrichInv(i, m));

  return { revenueToday, apptsToday: todayAppts.length, customersToday, outstanding, todayAppts: todayAppts.map((a) => enrichAppt(a, m)), recentActs, revenueSeries, popular, staffPerf, pendingTop };
}

/* ---------------- Appointments ---------------- */
export async function getAppointmentBoard(dateISO?: string) {
  const m = await loadMaps();
  const base = dateISO ? new Date(`${dateISO}T00:00:00`) : new Date();
  const day = startOfDay(base);
  const next = new Date(day.getTime() + 86400000);

  const offset = (day.getDay() + 6) % 7; // Monday-first week
  const weekStart = new Date(day.getTime() - offset * 86400000);
  const weekEnd = new Date(weekStart.getTime() + 7 * 86400000);

  const [rows, weekRows] = await Promise.all([
    db.select().from(appointments).where(and(gte(appointments.startAt, day), lt(appointments.startAt, next))).orderBy(asc(appointments.startAt)),
    db.select().from(appointments).where(and(gte(appointments.startAt, weekStart), lt(appointments.startAt, weekEnd))),
  ]);

  const counts = new Map<string, number>();
  for (const a of weekRows) {
    const k = toISODate(new Date(a.startAt));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart.getTime() + i * 86400000);
    return { iso: toISODate(d), label: d.toLocaleDateString("en-IN", { weekday: "short" }), num: d.getDate(), count: counts.get(toISODate(d)) ?? 0, isToday: toISODate(d) === toISODate(new Date()) };
  });

  return { dayISO: toISODate(day), appts: rows.map((a) => enrichAppt(a, m)), week, all: m };
}

/* ---------------- Customers ---------------- */
export async function getCustomers() {
  const [cs, appts, invs] = await Promise.all([
    db.select().from(customers).orderBy(desc(customers.createdAt)),
    db.select().from(appointments).orderBy(desc(appointments.startAt)),
    db.select().from(invoices),
  ]);
  const lastVisit = new Map<number, Date>();
  for (const a of appts) if (!lastVisit.has(a.customerId)) lastVisit.set(a.customerId, new Date(a.startAt));
  const outstanding = new Map<number, number>();
  for (const i of invs.filter((x) => x.status !== "paid")) outstanding.set(i.customerId, (outstanding.get(i.customerId) ?? 0) + (i.total - i.paidAmount));
  return cs.map((c) => ({ ...c, lastVisit: lastVisit.get(c.id) ?? null, due: outstanding.get(c.id) ?? 0 }));
}

export async function getCustomer(id: number) {
  const m = await loadMaps();
  const [c] = await db.select().from(customers).where(eq(customers.id, id));
  if (!c) return null;
  const [appts, invs] = await Promise.all([
    db.select().from(appointments).where(eq(appointments.customerId, id)).orderBy(desc(appointments.startAt)),
    db.select().from(invoices).where(eq(invoices.customerId, id)).orderBy(desc(invoices.createdAt)),
  ]);
  const timeline = [
    ...appts.map((a) => ({ kind: "visit" as const, date: new Date(a.startAt), appt: enrichAppt(a, m) })),
    ...invs.map((i) => ({ kind: "invoice" as const, date: new Date(i.createdAt), inv: i })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());
  const spend = invs.reduce((s, i) => s + i.paidAmount, 0);
  const due = invs.filter((i) => i.status !== "paid").reduce((s, i) => s + (i.total - i.paidAmount), 0);
  return { customer: c, appts: appts.map((a) => enrichAppt(a, m)), invoices: invs, timeline, spend, due };
}

/* ---------------- Inventory / Billing ---------------- */
export async function getBilling() {
  const m = await loadMaps();
  const rows = await db.select().from(invoices).orderBy(desc(invoices.createdAt)).limit(200);
  const collected = rows.reduce((s, i) => s + i.paidAmount, 0);
  const outstanding = rows.filter((i) => i.status !== "paid").reduce((s, i) => s + (i.total - i.paidAmount), 0);
  return { invoices: rows.map((i) => enrichInv(i, m)), collected, outstanding, count: rows.length, services: [...m.services.values()], customers: [...m.customers.values()] };
}

export async function getInvoice(id: number) {
  const m = await loadMaps();
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, id));
  if (!inv) return null;
  return { ...enrichInv(inv, m), service: m.services.get(inv.serviceId ?? -1) };
}

export async function getInventory() {
  const rows = await db.select().from(inventory).orderBy(asc(inventory.name));
  return { rows, low: rows.filter((r) => r.quantity <= r.lowStockAt).length, value: rows.reduce((s, r) => s + r.quantity * r.unitCost, 0) };
}

/* ---------------- Marketing ---------------- */
export async function getMarketing() {
  const cs = await getCustomers();
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const birthdays = cs.filter((c) => c.birthday?.startsWith(mm));
  const cutoff = daysAgo(45).getTime();
  const inactive = cs.filter((c) => (c.lastVisit ? c.lastVisit.getTime() < cutoff : new Date(c.createdAt).getTime() < cutoff));
  return { customers: cs, birthdays, inactive, month: now.toLocaleDateString("en-IN", { month: "long" }) };
}

/* ---------------- Reports ---------------- */
export async function getReports() {
  const m = await loadMaps();
  const [invs, appts, cs] = await Promise.all([
    db.select().from(invoices),
    db.select().from(appointments),
    db.select().from(customers),
  ]);

  const months: { name: string; total: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const total = invs.filter((x) => { const t = new Date(x.createdAt); return t >= d && t < end; }).reduce((s, x) => s + x.paidAmount, 0);
    months.push({ name: monthLabel(d), total });
  }

  const catTotals = new Map<string, number>();
  for (const i of invs) {
    const cat = i.serviceId ? (m.services.get(i.serviceId)?.category ?? "Custom") : "Custom";
    catTotals.set(cat, (catTotals.get(cat) ?? 0) + i.paidAmount);
  }
  const categories = [...catTotals.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  const staffBoard = [...m.staff.values()].filter((s) => s.active).map((s) => {
    const mine = appts.filter((a) => a.staffId === s.id && a.status === "completed");
    return { id: s.id, name: s.name, role: s.role, color: s.color, visits: mine.length, revenue: mine.reduce((sum, a) => sum + a.price, 0) };
  }).sort((a, b) => b.revenue - a.revenue);

  const topCustomers = cs.sort((a, b) => b.lifetimeValue - a.lifetimeValue).slice(0, 6);
  const totalRevenue = invs.reduce((s, i) => s + i.paidAmount, 0);

  return { months, categories, staffBoard, topCustomers, totalRevenue, totalVisits: appts.filter((a) => a.status === "completed").length, customerCount: cs.length };
}

/* ---------------- Staff ---------------- */
export async function getStaffBoard() {
  const m = await loadMaps();
  const today = startOfDay();
  const tomorrow = new Date(today.getTime() + 86400000);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const appts = await db.select().from(appointments).where(gte(appointments.startAt, monthStart));
  return {
    staff: [...m.staff.values()].map((s) => {
      const mine = appts.filter((a) => a.staffId === s.id);
      const done = mine.filter((a) => a.status === "completed");
      const todayMine = mine.filter((a) => new Date(a.startAt) >= today && new Date(a.startAt) < tomorrow);
      return { ...s, todayCount: todayMine.length, monthVisits: done.length, monthRevenue: done.reduce((sum, a) => sum + a.price, 0) };
    }).sort((a, b) => b.monthRevenue - a.monthRevenue),
  };
}

export async function getServices() {
  return db.select().from(services).orderBy(asc(services.category), asc(services.name));
}

export async function getFormData() {
  const m = await loadMaps();
  return {
    customers: [...m.customers.values()].sort((a, b) => a.name.localeCompare(b.name)),
    staff: [...m.staff.values()].filter((s) => s.active && s.status === "available"),
    services: [...m.services.values()].filter((s) => s.active),
  };
}
