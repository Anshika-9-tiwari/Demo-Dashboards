/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Zap,
  Thermometer,
  Gauge,
  Activity,
  AlertTriangle,
  Search,
  ArrowUpDown,
  Moon,
  Sun,
} from "lucide-react";
import Sidebar from "@/components/UniversalSidebar";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ZONES = ["Assembly A", "Assembly B", "Packaging", "Quality Control"];
const SENSORS = ["T-401", "P-102", "V-77", "H-09", "T-298", "P-304", "V-12", "H-55"];
const STATUSES = ["Active", "Warning", "Critical", "Maintenance"];

function generateData(startStr: string, endStr: string, segment: string) {
  const s = new Date(startStr + "T00:00:00");
  const e = new Date(endStr + "T00:00:00");
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return [];
  const out: any[] = [];
  const steps = 70;
  for (let i = 0; i < steps; i++) {
    const t = new Date(s.getTime() + (i / steps) * (e.getTime() - s.getTime()));
    const zone = segment === "All" ? ZONES[Math.floor(Math.random() * ZONES.length)] : segment;
    const temp = parseFloat((22 + Math.random() * 24 + (zone === "Quality Control" ? 4 : 0)).toFixed(1));
    const pressure = parseFloat((32 + Math.random() * 42 + (zone === "Assembly A" ? 6 : 0)).toFixed(1));
    const status =
      Math.random() > 0.9 ? "Critical" : Math.random() > 0.82 ? "Warning" : Math.random() > 0.98 ? "Maintenance" : "Active";
    out.push({
      time: t,
      timeStr: t.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      zone,
      sensor: SENSORS[Math.floor(Math.random() * SENSORS.length)],
      temp,
      pressure,
      status,
    });
  }
  out.sort((a: any, b: any) => a.time.getTime() - b.time.getTime());
  return out;
}

export default function UmakanDashboard() {
  const [dark, setDark] = useState(false);
  const [start, setStart] = useState("2024-05-01");
  const [end, setEnd] = useState("2024-05-07");
  const [segment, setSegment] = useState("All");
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState("time");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const rawData = useMemo(() => generateData(start, end, segment), [start, end, segment]);

  const filtered = useMemo(() => {
    if (!search.trim()) return rawData;
    const q = search.toLowerCase();
    return rawData.filter(
      (r: any) =>
        r.sensor.toLowerCase().includes(q) ||
        r.zone.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
    );
  }, [rawData, search]);

  const chartPoints = useMemo(() => {
    const step = Math.ceil(filtered.length / 16) || 1;
    return filtered.filter((_: any, i: number) => i % step === 0);
  }, [filtered]);

  const tableData = useMemo(() => {
    const arr = [...filtered];
    arr.sort((a: any, b: any) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (typeof av === "number" && typeof bv === "number") return sortDir === "asc" ? av - bv : bv - av;
      if (av instanceof Date && bv instanceof Date) return sortDir === "asc" ? av.getTime() - bv.getTime() : bv.getTime() - av.getTime();
      return sortDir === "asc" ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });
    return arr;
  }, [filtered, sortCol, sortDir]);

  const kpis = useMemo(() => {
    if (!filtered.length) return [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const avgTemp = filtered.reduce((s: any, r: any) => s + r.temp, 0) / filtered.length;
    const avgPress = filtered.reduce((s: any, r: any) => s + r.pressure, 0) / filtered.length;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const critical = filtered.filter((r: any) => r.status === "Critical").length;
    const uptime = ((filtered.length - critical) / filtered.length) * 100;
    return [
      { label: "Avg Temperature", value: avgTemp.toFixed(1) + "°C", sub: "Over selected range", trend: 2.4, up: true, Icon: Thermometer },
      { label: "Avg Pressure", value: avgPress.toFixed(1) + " PSI", sub: "Zone-weighted mean", trend: 1.8, up: true, Icon: Gauge },
      { label: "System Uptime", value: uptime.toFixed(1) + "%", sub: "Active vs total", trend: 0.9, up: true, Icon: Activity },
      { label: "Critical Events", value: critical.toString(), sub: "Requires review", trend: critical > 4 ? 6.2 : -3.5, up: false, Icon: AlertTriangle },
    ];
  }, [filtered]);

  const lineChart = {
    labels: chartPoints.map((d: any) => d.timeStr),
    datasets: [
      {
        label: "Temperature (°C)",
        data: chartPoints.map((d: any) => d.temp),
        tension: 0.35,
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56,189,248,0.08)",
        pointBackgroundColor: "#38bdf8",
        pointBorderColor: "#0f172a",
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        borderWidth: 3,
      },
    ],
  };

  const barChart = {
    labels: ZONES,
    datasets: [
      {
        label: "PSI",
        data: ZONES.map((z) => {
          const arr = filtered.filter((r: any) => r.zone === z);
          return arr.length ? parseFloat((arr.reduce((s: any, r: any) => s + r.pressure, 0) / arr.length).toFixed(1)) : 0;
        }),
        backgroundColor: ["#38bdf8", "#818cf8", "#fb7185", "#f59e0b"],
        borderRadius: 8,
        barThickness: 28,
      },
    ],
  };

  const donutChart = {
    labels: ["Active", "Warning", "Critical", "Maintenance"],
    datasets: [
      {
        data: [
          filtered.filter((r: any) => r.status === "Active").length,
          filtered.filter((r: any) => r.status === "Warning").length,
          filtered.filter((r: any) => r.status === "Critical").length,
          filtered.filter((r: any) => r.status === "Maintenance").length,
        ],
        backgroundColor: ["#10b981", "#f59e0b", "#ef4444", "#6366f1"],
        hoverOffset: 14,
        borderWidth: 0,
      },
    ],
  };

  const handleSort = (col: string) => {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(col);
      setSortDir("asc");
    }
  };

  const commonOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#f1f5f9",
        bodyColor: "#e2e8f0",
        borderColor: "#334155",
        borderWidth: 1,
        cornerRadius: 10,
        padding: 12,
      },
    },
  };

  return (
    <div className={`${dark ? "dark" : ""} min-h-screen bg-[#f8fafc] text-slate-900 dark:bg-[#0b1120] dark:text-slate-100 transition-colors duration-300 font-sans selection:bg-sky-300/30`}>
     
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#0f172a]/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-500 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Brand */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 shadow-lg shadow-orange-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-none truncate">
                  IIOT <span className="text-orange-400">Dashboard</span>
                </h1>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-300 truncate">
                  Automation Sensor Analytics — Demo
                </p>
              </div>
            </div>

            {/* Filters */}
            <div className="hidden md:inline-flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-500 rounded-xl px-3 py-2 shadow-sm w-full sm:w-auto">
                <input
                  type="date"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="bg-transparent text-sm font-medium focus:outline-none w-full sm:w-28 lg:w-32 text-slate-700 dark:text-slate-200"
                />
                <span className="text-slate-300 dark:text-slate-600 mx-1">→</span>
                <input
                  type="date"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="bg-transparent text-sm font-medium focus:outline-none w-full sm:w-28 lg:w-32 text-slate-700 dark:text-slate-200"
                />
              </div>

              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm font-medium rounded-xl px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400/50 text-slate-700 dark:text-slate-200 w-full sm:w-auto"
              >
                <option>All</option>
                {ZONES.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>

              <button
                onClick={() => setDark((d) => !d)}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 shadow-sm hover:scale-105 transition active:scale-95 shrink-0"
                aria-label="Toggle dark mode"
                title="Toggle dark mode"
              >
                {dark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-400" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-10">

        {/* KPI Cards */}
        <section aria-label="KPIs">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6">
            {kpis.map((k, i) => (
              <article
                key={i}
                className="relative bg-white dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-600 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-200/50 dark:shadow-black/20 backdrop-blur-sm hover:-translate-y-1 transition-all duration-300 overflow-hidden group"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#ff7900] to-[#f3a159] opacity-90" />
                <div className="flex items-start justify-between mb-5">
                  <span className="text-[11px] font-bold tracking-widest uppercase text-slate-400 dark:text-slate-400">{k.label}</span>
                  <div className="p-2 rounded-full bg-sky-50 dark:bg-sky-900/20 text-sky-600 dark:text-sky-300 group-hover:scale-110 transition-transform duration-200">
                    <k.Icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-3">{k.value}</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${k.up ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300"}`}
                  >
                    {k.up ? "↑" : "↓"} {Math.abs(Number(k.trend)).toFixed(1)}%
                  </span>
                  <span className="text-xs font-medium text-slate-400 dark:text-slate-400">{k.sub}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Charts */}
        <section aria-label="Charts">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Line */}
            <div className="bg-white dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-600 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-200/40 dark:shadow-black/20">
              <div className="flex items-center justify-between mb-4 gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Temperature Trend</h3>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 shrink-0">Live</span>
              </div>
              <div className="h-72">
                <Line
                  data={lineChart}
                  options={{
                    ...commonOpts,
                    scales: {
                      y: { grid: { color: "rgba(148,163,184,0.12)" }, ticks: { color: "#94a3b8", font: { size: 11 } }, title: { display: true, text: "°C", color: "#94a3b8" } },
                      x: { grid: { display: false }, ticks: { color: "#94a3b8", maxRotation: 30, minRotation: 30, font: { size: 11 } } },
                    },
                    animation: { duration: 1000, easing: "easeOutQuart" },
                  }}
                />
              </div>
            </div>

            {/* Bar */}
            <div className="bg-white dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-600 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-200/40 dark:shadow-black/20">
              <div className="flex items-center justify-between mb-4 gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Pressure by Zone</h3>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-300 shrink-0">Avg</span>
              </div>
              <div className="h-72">
                <Bar
                  data={barChart}
                  options={{
                    ...commonOpts,
                    scales: {
                      y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.12)" }, ticks: { color: "#94a3b8", font: { size: 11 } }, title: { display: true, text: "PSI", color: "#94a3b8" } },
                      x: { grid: { display: false }, ticks: { color: "#94a3b8", font: { size: 11 } } },
                    },
                    animation: { duration: 1000, easing: "easeOutQuart" },
                  }}
                />
              </div>
            </div>

            {/* Donut */}
            <div className="bg-white dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-600 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-200/40 dark:shadow-black/20 md:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between mb-4 gap-2">
                <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Status Distribution</h3>
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-300 shrink-0">Real-time</span>
              </div>
              <div className="h-72 flex items-center justify-center">
                <Doughnut
                  data={donutChart}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: "bottom", labels: { color: "#94a3b8", font: { size: 11 }, padding: 16, usePointStyle: true, pointStyle: "circle" } },
                      tooltip: {
                        backgroundColor: "#0f172a",
                        titleColor: "#f1f5f9",
                        bodyColor: "#e2e8f0",
                        borderColor: "#334155",
                        borderWidth: 1,
                        cornerRadius: 8,
                        padding: 10,
                        callbacks: { label: (ctx: any) => ` ${ctx.label}: ${ctx.raw}` },
                      },
                    },
                    animation: { animateScale: true, animateRotate: true, duration: 900 },
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Data Table */}
        <section aria-label="Sensor Log">
          <div className="bg-white dark:bg-[#111827]/60 border border-slate-200 dark:border-slate-600 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-black/20 overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-xl sm:text-2xl tracking-tight">Sensor Log</h2>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5">Sortable • Filterable • Live data</p>
              </div>
              <div className="relative w-full md:w-80 lg:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search sensor, zone, status..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-4 py-2.5 w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-400/40 text-slate-800 dark:text-slate-200 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left" aria-label="Sensor data">
                <thead className="text-[10px] sm:text-[11px] font-extrabold uppercase text-slate-500 dark:text-slate-300 bg-slate-50 dark:bg-[#0f172a] border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    {[
                      { key: "time", label: "Time" },
                      { key: "zone", label: "Zone" },
                      { key: "sensor", label: "Sensor ID" },
                      { key: "temp", label: "Temp (°C)" },
                      { key: "pressure", label: "Pressure (PSI)" },
                      { key: "status", label: "Status" },
                    ].map(({ key, label }) => (
                      <th
                        key={key}
                        onClick={() => handleSort(key)}
                        className="px-3 sm:px-6 py-3 whitespace-nowrap cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 select-none"
                      >
                        {label} <ArrowUpDown className="inline w-3 h-3 ml-0.5 opacity-70" />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {tableData.map((row: any, i: number) => (
                    <tr key={i} className="hover:bg-sky-50/40 dark:hover:bg-white/5 transition-colors">
                      <td className="px-3 sm:px-6 py-3 font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.timeStr}</td>
                      <td className="px-3 sm:px-6 py-3 whitespace-nowrap">{row.zone}</td>
                      <td className="px-3 sm:px-6 py-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">{row.sensor}</td>
                      <td className="px-3 sm:px-6 py-3 font-mono whitespace-nowrap">{row.temp}°C</td>
                      <td className="px-3 sm:px-6 py-3 font-mono whitespace-nowrap">{row.pressure} PSI</td>
                      <td className="px-3 sm:px-6 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold ${row.status === "Active" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : row.status === "Warning" ? "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" : row.status === "Critical" ? "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {tableData.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-slate-400 font-medium">No records match your filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-600 bg-white dark:bg-[#111827]/40 py-6 px-6 text-center text-xs font-medium text-slate-400">
        Umakan Technologies — Automation Sensor Dashboard • Simulated data • Responsive for all devices
      </footer>
    </div>
  );
}