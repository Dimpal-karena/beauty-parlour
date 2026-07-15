"use client";

import {
  BarChart3, CalendarDays, LayoutDashboard, Megaphone, Package, Receipt, Scissors, Sparkles, Users, UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/services", label: "Services", icon: Scissors },
  { href: "/staff", label: "Staff", icon: UsersRound },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/marketing", label: "Marketing", icon: Megaphone },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#e8b4b8] via-[#b76e79] to-[#8a4a54] text-white shadow-[0_6px_16px_-4px_rgba(183,110,121,.6)]">
        <Sparkles size={16} strokeWidth={1.8} />
      </span>
      <span>
        <span className="font-display block text-[17px] font-medium tracking-[0.08em] text-white">LUMIÈRE</span>
        <span className="block text-[9px] font-semibold uppercase tracking-[0.3em] text-white/35">Studio Suite</span>
      </span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-[#0e0c0b] px-4 py-6 md:flex">
        <div className="px-2"><Brand /></div>
        <nav className="mt-9 flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href} href={href}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] transition-all duration-200 ${
                  active ? "bg-white/[0.08] text-white" : "text-white/45 hover:bg-white/[0.05] hover:text-white/85"
                }`}
              >
                {active && <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[#e8b4b8] to-[#b76e79]" />}
                <Icon size={16.5} strokeWidth={1.7} className={active ? "text-[#e8b4b8]" : ""} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.04] p-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#e8b4b8]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Demo mode
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/40">Live data, no sign-in required. Push to GitHub to deploy.</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0e0c0b] px-4 pb-3 pt-4 md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <Brand />
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/50">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Demo
          </span>
        </div>
        <nav className="scrollbar-hide -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link key={href} href={href}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] transition-colors ${active ? "bg-[#b76e79] text-white" : "bg-white/[0.06] text-white/55"}`}>
                <Icon size={13} strokeWidth={1.8} /> {label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
