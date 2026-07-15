"use client";

import type { Customer, Service, Staff } from "@/db/schema";
import {
  addPayment, addProduct, createAppointment, createCustomer, createInvoice, createService, createStaff, rescheduleAppointment,
} from "@/lib/actions";
import { useState, type ReactNode } from "react";
import { Dialog } from "./dialog";

const L = ({ children }: { children: ReactNode }) => <label className="label">{children}</label>;
const Row = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-2 gap-3">{children}</div>;

function todayISO() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const Submit = ({ label }: { label: string }) => (
  <button type="submit" className="btn btn-rose mt-2 w-full">{label}</button>
);

export function NewAppointmentDialog({ customers, staff, services, trigger, presetCustomer }: {
  customers: Customer[]; staff: Staff[]; services: Service[]; trigger: ReactNode; presetCustomer?: number;
}) {
  return (
    <Dialog trigger={trigger} title="New appointment" sub="Booked slots are confirmed automatically" wide>
      {(close) => (
        <form action={createAppointment} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div>
            <L>Customer</L>
            <select name="customerId" className="field" required defaultValue={presetCustomer ?? ""}>
              <option value="" disabled>Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
            </select>
          </div>
          <Row>
            <div>
              <L>Service</L>
              <select name="serviceId" className="field" required defaultValue="">
                <option value="" disabled>Select service</option>
                {services.map((s) => <option key={s.id} value={s.id}>{s.name} · ₹{s.price}</option>)}
              </select>
            </div>
            <div>
              <L>Stylist</L>
              <select name="staffId" className="field" required defaultValue="">
                <option value="" disabled>Assign staff</option>
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.role}</option>)}
              </select>
            </div>
          </Row>
          <Row>
            <div><L>Date</L><input type="date" name="date" className="field" required defaultValue={todayISO()} /></div>
            <div><L>Time</L><input type="time" name="time" className="field" required defaultValue="11:00" /></div>
          </Row>
          <div><L>Notes</L><input name="notes" className="field" placeholder="Preferences, occasion, allergies…" /></div>
          <Submit label="Book appointment" />
        </form>
      )}
    </Dialog>
  );
}

export function RescheduleDialog({ id, date, time, trigger }: { id: number; date: string; time: string; trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="Reschedule" sub={`Appointment #${id}`}>
      {(close) => (
        <form action={rescheduleAppointment} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <input type="hidden" name="id" value={id} />
          <Row>
            <div><L>New date</L><input type="date" name="date" className="field" required defaultValue={date} /></div>
            <div><L>New time</L><input type="time" name="time" className="field" required defaultValue={time} /></div>
          </Row>
          <Submit label="Reschedule appointment" />
        </form>
      )}
    </Dialog>
  );
}

export function NewCustomerDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="New customer" sub="Create a profile — loyalty points accrue automatically">
      {(close) => (
        <form action={createCustomer} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div><L>Full name</L><input name="name" className="field" required placeholder="e.g. Aishwarya Rao" /></div>
          <Row>
            <div><L>Phone</L><input name="phone" className="field" required placeholder="98XXXXXXXX" /></div>
            <div><L>Gender</L>
              <select name="gender" className="field" defaultValue="female">
                <option value="female">Female</option><option value="male">Male</option><option value="other">Other</option>
              </select>
            </div>
          </Row>
          <Row>
            <div><L>Email</L><input name="email" type="email" className="field" placeholder="optional" /></div>
            <div><L>Birthday</L><input name="birthday" type="date" className="field" /></div>
          </Row>
          <div><L>Notes</L><input name="notes" className="field" placeholder="Allergies, preferences…" /></div>
          <Submit label="Create customer" />
        </form>
      )}
    </Dialog>
  );
}

export function NewServiceDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="New service" sub="Adds to the booking & billing catalogues">
      {(close) => (
        <form action={createService} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div><L>Service name</L><input name="name" className="field" required placeholder="e.g. Hair Botox Therapy" /></div>
          <Row>
            <div><L>Category</L>
              <select name="category" className="field" defaultValue="Hair">
                {["Hair", "Skin & Facial", "Spa", "Makeup", "Nails", "Custom"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><L>Duration (min)</L><input name="durationMin" type="number" className="field" defaultValue={60} min={15} step={15} /></div>
          </Row>
          <Row>
            <div><L>Price (₹)</L><input name="price" type="number" className="field" required min={0} placeholder="1499" /></div>
            <div><L>Description</L><input name="description" className="field" placeholder="Short line" /></div>
          </Row>
          <Submit label="Add service" />
        </form>
      )}
    </Dialog>
  );
}

export function NewStaffDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="New team member" sub="Appears in booking & performance boards">
      {(close) => (
        <form action={createStaff} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div><L>Full name</L><input name="name" className="field" required placeholder="e.g. Rhea Menon" /></div>
          <Row>
            <div><L>Role</L><input name="role" className="field" required placeholder="Senior Stylist" /></div>
            <div><L>Phone</L><input name="phone" className="field" required placeholder="98XXXXXXXX" /></div>
          </Row>
          <Row>
            <div><L>Email</L><input name="email" type="email" className="field" placeholder="optional" /></div>
            <div><L>Specialties</L><input name="specialties" className="field" placeholder="Colour, Cuts" /></div>
          </Row>
          <Submit label="Add team member" />
        </form>
      )}
    </Dialog>
  );
}

export function NewInvoiceDialog({ customers, services, trigger }: { customers: Customer[]; services: Service[]; trigger: ReactNode }) {
  const [custom, setCustom] = useState(false);
  return (
    <Dialog trigger={trigger} title="New invoice" sub="GST 18% applied automatically · CGST + SGST split on print" wide>
      {(close) => (
        <form action={createInvoice} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div>
            <L>Billed to</L>
            <select name="customerId" className="field" required defaultValue="">
              <option value="" disabled>Select customer</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
            </select>
          </div>
          <div>
            <L>Service</L>
            <select name="serviceId" className="field" defaultValue="" onChange={(e) => setCustom(e.target.value === "custom")}>
              <option value="" disabled>Select service</option>
              {services.map((s) => <option key={s.id} value={s.id}>{s.name} · ₹{s.price}</option>)}
              <option value="custom">— Custom line item —</option>
            </select>
          </div>
          {custom && (
            <Row>
              <div><L>Item label</L><input name="label" className="field" required placeholder="e.g. Product retail" /></div>
              <div><L>Unit amount (₹)</L><input name="amount" type="number" className="field" required min={0} placeholder="1299" /></div>
            </Row>
          )}
          <Row>
            <div><L>Qty</L><input name="qty" type="number" className="field" defaultValue={1} min={1} /></div>
            <div><L>Discount (₹)</L><input name="discount" type="number" className="field" defaultValue={0} min={0} /></div>
          </Row>
          <Row>
            <div><L>Payment</L>
              <select name="pay" className="field" defaultValue="none">
                <option value="none">Collect later</option><option value="partial">Partial now</option><option value="full">Fully paid</option>
              </select>
            </div>
            <div><L>Method</L>
              <select name="method" className="field" defaultValue="upi">
                <option value="upi">UPI</option><option value="card">Card</option><option value="cash">Cash</option>
              </select>
            </div>
          </Row>
          <div><L>Amount received now (if partial)</L><input name="paidAmount" type="number" className="field" min={0} placeholder="0" /></div>
          <Submit label="Generate GST invoice" />
        </form>
      )}
    </Dialog>
  );
}

export function PaymentDialog({ id, due, trigger }: { id: number; due: number; trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="Collect payment" sub={`Outstanding ₹${due.toLocaleString("en-IN")}`}>
      {(close) => (
        <form action={addPayment} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <input type="hidden" name="id" value={id} />
          <Row>
            <div><L>Amount (₹)</L><input name="amount" type="number" className="field" required min={1} max={due} defaultValue={due} /></div>
            <div><L>Method</L>
              <select name="method" className="field" defaultValue="upi">
                <option value="upi">UPI</option><option value="card">Card</option><option value="cash">Cash</option>
              </select>
            </div>
          </Row>
          <Submit label="Record payment" />
        </form>
      )}
    </Dialog>
  );
}

export function NewProductDialog({ trigger }: { trigger: ReactNode }) {
  return (
    <Dialog trigger={trigger} title="New product" sub="Track stock, supplier and low-stock alerts">
      {(close) => (
        <form action={addProduct} onSubmit={() => setTimeout(close, 120)} className="space-y-3.5">
          <div><L>Product name</L><input name="name" className="field" required placeholder="e.g. Kérastase Hair Mask" /></div>
          <Row>
            <div><L>Category</L>
              <select name="category" className="field" defaultValue="Hair Care">
                {["Hair Care", "Colour", "Facial", "Spa", "Makeup", "Nails", "Consumables", "Retail"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><L>Supplier</L><input name="supplier" className="field" placeholder="Vendor name" /></div>
          </Row>
          <div className="grid grid-cols-3 gap-3">
            <div><L>Qty</L><input name="quantity" type="number" className="field" required min={0} defaultValue={10} /></div>
            <div><L>Alert at</L><input name="lowStockAt" type="number" className="field" required min={1} defaultValue={5} /></div>
            <div><L>Unit cost ₹</L><input name="unitCost" type="number" className="field" required min={0} placeholder="450" /></div>
          </div>
          <Submit label="Add to inventory" />
        </form>
      )}
    </Dialog>
  );
}
