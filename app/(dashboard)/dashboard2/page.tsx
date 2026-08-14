"use client";

import { useState, useMemo, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Reading = {
  id: string;
  segment: string;
  type: string;
  value: number;
  timestamp: string;
};

const SEGMENTS = ["Factory Floor", "Warehouse", "R&D Lab", "Office"];
const BLUE = "#255EF7";
const ORANGE = "#FF6A1A";

const mockLineData = [
  { time: "00:00", temp: 21.2, hum: 44 },
  { time: "04:00", temp: 22.1, hum: 46 },
  { time: "08:00", temp: 24.5, hum: 52 },
  { time: "12:00", temp: 26.8, hum: 48 },
  { time: "16:00", temp: 25.4, hum: 45 },
  { time: "20:00", temp: 23.1, hum: 43 },
  { time: "Now", temp: 23.8, hum: 47 },
];

const barData = [
  { name: "Factory", energy: 68 },
  { name: "Warehouse", energy: 45 },
  { name: "R&D Lab", energy: 32 },
  { name: "Office", energy: 39 },
];

const donutData = [
  { name: "Temperature", value: 35 },
  { name: "Humidity", value: 28 },
  { name: "Air Quality", value: 22 },
  { name: "Energy", value: 15 },
];

const COLORS = [BLUE, ORANGE, "#8B9EFF", "#FFB07A"];

export default function Dashboard() {
  const [segment, setSegment] = useState("All");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<keyof Reading>("timestamp");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [readings, setReadings] = useState<Reading[]>([
    {
      id: "SEN-001",
      segment: "Factory Floor",
      type: "Temperature",
      value: 24.5,
      timestamp: "09:14 AM",
    },
    {
      id: "SEN-002",
      segment: "Warehouse",
      type: "Humidity",
      value: 52.1,
      timestamp: "09:12 AM",
    },
    {
      id: "SEN-003",
      segment: "R&D Lab",
      type: "Temperature",
      value: 21.8,
      timestamp: "09:10 AM",
    },
    {
      id: "SEN-004",
      segment: "Office",
      type: "Air Quality",
      value: 87,
      timestamp: "09:08 AM",
    },
    {
      id: "SEN-005",
      segment: "Factory Floor",
      type: "Energy",
      value: 32.4,
      timestamp: "09:05 AM",
    },
    {
      id: "SEN-006",
      segment: "Warehouse",
      type: "Temperature",
      value: 19.2,
      timestamp: "09:01 AM",
    },
    {
      id: "SEN-007",
      segment: "R&D Lab",
      type: "Humidity",
      value: 41.3,
      timestamp: "08:58 AM",
    },
    {
      id: "SEN-008",
      segment: "Office",
      type: "Temperature",
      value: 22.3,
      timestamp: "08:55 AM",
    },
  ]);

  // Live data simulation
  useEffect(() => {
    const i = setInterval(() => {
      setReadings((r) =>
        r.map((x) =>
          x.type === "Temperature"
            ? {
                ...x,
                value: +(x.value + (Math.random() - 0.5) * 0.3).toFixed(1),
              }
            : x
        )
      );
    }, 4000);
    return () => clearInterval(i);
  }, []);

  const filtered = useMemo(() => {
    let f = readings.filter(
      (r) =>
        (segment === "All" || r.segment === segment) &&
        (r.id.toLowerCase().includes(search.toLowerCase()) ||
          r.type.toLowerCase().includes(search.toLowerCase()))
    );
    return f.sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      if (sortDir === "asc")
        return av > bv ? 1 : av < bv ? -1 : 0;
      else return av < bv ? 1 : av > bv ? -1 : 0;
    });
  }, [readings, segment, search, sortKey, sortDir]);

  const avgTemp = useMemo(() => {
    const temps = filtered.filter((f) => f.type === "Temperature");
    const len = temps.length || 1;
    return (temps.reduce((s, c) => s + c.value, 0) / len).toFixed(1);
  }, [filtered]);

  return (
    <div className="min-h-screen bg-[#fbfcff] text-zinc-900">
      {/* Responsive Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-zinc-100">
        <div className="mx-auto max-w-[1600px] px-6  lg:px-8 h-auto lg:h-[84px] py-5 lg:py-0 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#255EF7] flex items-center justify-center text-white font-black shadow-md shadow-blue-600/20 shrink-0">
              X
            </div>
            <div>
              <div className="font-bold leading-none tracking-tight text-base sm:text-lg">
                Sensor Dashboard
              </div>
              <div className="text-[10px] tracking-widest text-zinc-400 mt-0.5 uppercase">
                Automation OS - (DEMO)
              </div>
            </div>
            <span className="hidden md:inline-flex ml-4 items-center gap-2 text-[11px] sm:text-xs bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-100 whitespace-nowrap">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              42 sensors live via MQTT
            </span>
          </div>

          {/* Filters — full width on mobile, auto on desktop */}
          <div className="hidden md:inline-flex  items-center gap-2 sm:gap-3 w-full lg:w-auto">
            <input
              type="date"
              defaultValue="2025-01-27"
              className="border border-zinc-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 w-full sm:w-auto"
            />
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="border border-zinc-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 w-full sm:w-auto"
            >
              <option value="All">All Segments</option>
              {SEGMENTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-6 py-6 lg:py-8 space-y-6 lg:space-y-8">
        {/* KPIs */}
        <section aria-label="Key metrics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Avg Temperature",
                value: `${avgTemp}°C`,
                trend: "+2.4%",
                up: true,
                icon: "🌡️",
                accent: BLUE,
              },
              {
                label: "Avg Humidity",
                value: "47.3%",
                trend: "-1.2%",
                up: false,
                icon: "💧",
                accent: ORANGE,
              },
              {
                label: "Energy Usage",
                value: "184 kWh",
                trend: "-12% saved",
                up: true,
                icon: "⚡",
                accent: ORANGE,
              },
              {
                label: "Active Alerts",
                value: "7",
                trend: "3 critical",
                up: false,
                icon: "🔔",
                accent: BLUE,
              },
            ].map((k) => (
              <article
                key={k.label}
                className="bg-white rounded-[20px] border border-zinc-100 p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_40px_rgba(0,0,0,0.08)] transition-all"
              >
                <div className="flex justify-between items-start">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider leading-tight">
                    {k.label}
                  </span>
                  <span className="text-base" aria-hidden="true">
                    {k.icon}
                  </span>
                </div>
                <div className="mt-3 text-[26px] sm:text-[32px] font-semibold tracking-tight tabular-nums leading-none">
                  {k.value}
                </div>
                <div
                  className={`mt-3 inline-flex items-center gap-1 text-[11px] sm:text-xs px-2.5 py-1 rounded-full font-semibold ${k.up ? "bg-blue-50 text-[#255EF7]" : "bg-orange-50 text-[#FF6A1A]"}`}
                >
                  {k.up ? "↑" : "↓"} {k.trend}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Charts */}
        <section aria-label="Charts">
          {/* Line + Donut row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-4">
            {/* Line chart */}
            <div className="lg:col-span-2 bg-white rounded-[20px] border border-zinc-100 p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-5">
                <h3 className="font-bold text-base sm:text-lg tracking-tight">
                  Temperature & Humidity Trend
                </h3>
                <span className="text-[11px] text-zinc-400 font-medium">
                  Live MQTT feed
                </span>
              </div>
              <div className="h-[260px] sm:h-[280px] md:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockLineData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={30}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "none",
                        boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temp"
                      stroke={BLUE}
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6 }}
                      name="Temp (°C)"
                    />
                    <Line
                      type="monotone"
                      dataKey="hum"
                      stroke={ORANGE}
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6 }}
                      name="Humidity (%)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Donut */}
            <div className="bg-white rounded-[20px] border border-zinc-100 p-5 sm:p-5 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
              <h3 className="font-bold text-base sm:text-lg tracking-tight mb-5">
                Sensor Distribution
              </h3>
              <div className="h-[260px] sm:h-[280px] md:h-[300px] text-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                      }
                    >
                      {donutData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bar chart */}
          <div className="mt-10 bg-white rounded-[20px] border border-zinc-100 p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <h3 className="font-bold text-base sm:text-lg tracking-tight mb-4 sm:mb-6">
              Energy Consumption by Segment
            </h3>
            <div className="h-[260px] sm:h-[300px] md:h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid stroke="#f4f4f5" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    cursor={{ fill: "#f8f8ff" }}
                    contentStyle={{ borderRadius: 12, border: "none" }}
                  />
                  <Bar
                    dataKey="energy"
                    fill={BLUE}
                    radius={[10, 10, 0, 0]}
                    barSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Table */}
        <section aria-label="Live Sensor Readings">
          <div className="bg-white rounded-[20px] border border-zinc-100 overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-50">
              <h3 className="font-bold text-base sm:text-xl tracking-tight">
                Live Sensor Readings
              </h3>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter sensors..."
                className="w-full sm:w-64 lg:w-80 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 bg-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-[#fbfcff] text-zinc-400 text-[10px] sm:text-xs uppercase tracking-wider">
                  <tr>
                    {[
                      { label: "Sensor ID", key: "id" },
                      { label: "Segment", key: "segment" },
                      { label: "Type", key: "type" },
                      { label: "Value", key: "value" },
                      { label: "Timestamp", key: "timestamp" },
                    ].map((h) => (
                      <th
                        key={h.key}
                        onClick={() => {
                          setSortKey(h.key as keyof Reading);
                          setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                        }}
                        className="text-left px-4 sm:px-6 py-3 sm:py-4 cursor-pointer hover:text-zinc-700 select-none whitespace-nowrap transition-colors"
                      >
                        {h.label} ↕
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr
                      key={r.id}
                      className="border-t border-zinc-100 hover:bg-blue-50/40 transition-colors"
                    >
                      <td className="px-4 sm:px-6 py-3 sm:py-4 font-mono font-semibold whitespace-nowrap">
                        {r.id}
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 bg-zinc-50 border border-zinc-100 rounded-full text-[11px] sm:text-xs">
                          {r.segment}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                        {r.type}
                      </td>
                      <td
                        className="px-4 sm:px-6 py-3 sm:py-4 font-bold whitespace-nowrap"
                        style={{
                          color: r.type === "Temperature" ? BLUE : ORANGE,
                        }}
                      >
                        {r.value}
                        {r.type === "Temperature"
                          ? "°C"
                          : r.type === "Energy"
                          ? " kWh"
                          : "%"}
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-zinc-500 whitespace-nowrap">
                        {r.timestamp}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-6 py-10 text-center text-zinc-400 text-sm"
                      >
                        No records match filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Footer note */}
        <div className="text-center font-medium text-zinc-400 text-xs sm:text-sm">
          @Umakan_Technologies
        </div>
      </main>
    </div>
  );
}