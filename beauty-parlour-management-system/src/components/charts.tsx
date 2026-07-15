"use client";

import { useEffect, useState } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

const tooltipStyle = { borderRadius: 12, border: "1px solid rgba(23,19,19,.08)", fontSize: 12, boxShadow: "0 8px 24px rgba(0,0,0,.08)" };

export function RevenueArea({ data, height = 230 }: { data: { name: string; total: number }[]; height?: number }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height }} />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="rose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B76E79" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#B76E79" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(23,19,19,.06)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: "rgba(23,19,19,.4)" }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={40} />
          <YAxis tick={{ fontSize: 10.5, fill: "rgba(23,19,19,.4)" }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: number) => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Revenue"]} />
          <Area type="monotone" dataKey="total" stroke="#B76E79" strokeWidth={2.2} fill="url(#rose)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const DONUT_COLORS = ["#B76E79", "#171313", "#E8B4B8", "#C9973B", "#8A6FA8", "#5B8C7B"];

export function CategoryDonut({ data, height = 230 }: { data: { name: string; value: number }[]; height?: number }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height }} />;
  return (
    <div style={{ height }} className="relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="88%" paddingAngle={3} strokeWidth={0} cornerRadius={5}>
            {data.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`₹${Number(v).toLocaleString("en-IN")}`, name]} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-black/35">Mix</span>
        <span className="font-display text-xl font-medium">{data.length}</span>
        <span className="text-[10px] text-black/40">categories</span>
      </div>
    </div>
  );
}

export function MonthlyBars({ data, height = 240 }: { data: { name: string; total: number }[]; height?: number }) {
  const mounted = useMounted();
  if (!mounted) return <div style={{ height }} />;
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -14, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(23,19,19,.06)" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "rgba(23,19,19,.45)" }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 10.5, fill: "rgba(23,19,19,.4)" }} tickLine={false} axisLine={false} width={52} tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(183,110,121,.06)" }} formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Collected"]} />
          <Bar dataKey="total" radius={[7, 7, 2, 2]}>
            {data.map((_, i) => <Cell key={i} fill={i === data.length - 1 ? "#B76E79" : "#171313"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
