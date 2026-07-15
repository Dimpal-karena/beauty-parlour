import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  gender: text("gender").notNull().default("female"),
  birthday: text("birthday"), // "MM-DD"
  notes: text("notes").notNull().default(""),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
  totalVisits: integer("total_visits").notNull().default(0),
  lifetimeValue: integer("lifetime_value").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  color: text("color").notNull().default("#B76E79"),
  specialties: text("specialties").notNull().default(""),
  status: text("status").notNull().default("available"), // available | on-leave
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // Hair | Skin & Facial | Spa | Makeup | Nails | Custom
  description: text("description").notNull().default(""),
  price: integer("price").notNull(),
  durationMin: integer("duration_min").notNull().default(60),
  active: boolean("active").notNull().default(true),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => customers.id),
  staffId: integer("staff_id").notNull().references(() => staff.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  startAt: timestamp("start_at").notNull(),
  status: text("status").notNull().default("booked"), // booked | confirmed | completed | cancelled | no-show
  notes: text("notes").notNull().default(""),
  price: integer("price").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  number: text("number").notNull().default(""),
  customerId: integer("customer_id").notNull().references(() => customers.id),
  appointmentId: integer("appointment_id").references(() => appointments.id),
  serviceId: integer("service_id").references(() => services.id),
  label: text("label").notNull(),
  qty: integer("qty").notNull().default(1),
  amount: integer("amount").notNull(), // subtotal (qty * price)
  discount: integer("discount").notNull().default(0),
  gstRate: integer("gst_rate").notNull().default(18),
  tax: integer("tax").notNull().default(0),
  total: integer("total").notNull(),
  paidAmount: integer("paid_amount").notNull().default(0),
  method: text("method").notNull().default("upi"), // cash | card | upi
  status: text("status").notNull().default("unpaid"), // paid | partial | unpaid
  createdAt: timestamp("created_at").notNull().defaultNow(),
  paidAt: timestamp("paid_at"),
});

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull().default("Retail"),
  supplier: text("supplier").notNull().default(""),
  quantity: integer("quantity").notNull().default(0),
  lowStockAt: integer("low_stock_at").notNull().default(5),
  unitCost: integer("unit_cost").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().default("info"), // appointment | invoice | customer | inventory | info
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Customer = typeof customers.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Product = typeof inventory.$inferSelect;
export type Activity = typeof activities.$inferSelect;
