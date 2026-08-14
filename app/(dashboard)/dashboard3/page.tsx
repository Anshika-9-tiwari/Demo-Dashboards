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
  Database,
  Wifi,
  Menu,
} from "lucide-react";
import { getDefaultData, ZONE_OPTIONS, STATUS_COLORS, SensorRow } from "@/lib/data";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

export default function UmakanDashboard() {
  const [start, setStart] = useState("2024-05-01");
  const [end, setEnd] = useState("2024-05-07");
  const [zone, setZone] = useState("All");
  const [q, setQ] = useState("");
  const [sortCol, setSortCol] = useState<keyof SensorRow>("time");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const data = useMemo(() => getDefaultData(start, end, zone), [start, end, zone]);

  const filtered = useMemo(() => {
    if (!q.trim()) return data;
    const s = q.toLowerCase();
    return data.filter(
      (r) => r.sensorId.toLowerCase().includes(s) || r.zone.toLowerCase().includes(s) || r.status.toLowerCase().includes(s)
    );
  }, [data, q]);

  const sorted = useMemo(() => {
    const a = [...filtered];
    a.sort((x, y) => {
      const xv = x[sortCol];
      const yv = y[sortCol];
      if (typeof xv === "number" && typeof yv === "number") return sortDir === "asc" ? xv - yv : yv - xv;
      if (xv instanceof Date && yv instanceof Date) return sortDir === "asc" ? xv.getTime() - yv.getTime() : yv.getTime() - xv.getTime();
      return sortDir === "asc" ? String(xv).localeCompare(String(yv)) : String(yv).localeCompare(String(xv));
    });
    return a;
  }, [filtered, sortCol, sortDir]);

  const kpis = useMemo(() => {
    if (!filtered.length) return [];
    const avgTemp = filtered.reduce((s, r) => s + r.temp, 0) / filtered.length;
    const avgPress = filtered.reduce((s, r) => s + r.pressure, 0) / filtered.length;
    const critical = filtered.filter((r) => r.status === "Critical").length;
    const uptime = ((filtered.length - critical) / filtered.length) * 100;
    return [
      { label: "Avg Temperature", value: avgTemp.toFixed(1) + "°C", sub: "InfluxDB / MQTT", trend: 2.4, up: true, Icon: Thermometer, color: "text-blue-600 bg-blue-50" },
      { label: "Avg Pressure", value: avgPress.toFixed(1) + " PSI", sub: "Zone-weighted mean", trend: 1.8, up: true, Icon: Gauge, color: "text-orange-600 bg-orange-50" },
      { label: "System Uptime", value: uptime.toFixed(1) + "%", sub: "Active ratio", trend: 0.9, up: true, Icon: Activity, color: "text-blue-600 bg-blue-50" },
      { label: "Critical Events", value: String(critical), sub: "Requires review", trend: critical > 3 ? 6.2 : -2.1, up: false, Icon: AlertTriangle, color: "text-red-600 bg-red-50" },
    ];
  }, [filtered]);

  const sample = useMemo(() => {
    const step = Math.ceil(filtered.length / 16) || 1;
    return filtered.filter((_, i) => i % step === 0);
  }, [filtered]);

  const lineData = {
    labels: sample.map((d) => d.time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })),
    datasets: [
      {
        label: "Temperature °C",
        data: sample.map((d) => d.temp),
        tension: 0.35,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.08)",
        pointBackgroundColor: "#2563eb",
        pointBorderColor: "#fff",
        pointRadius: 4,
        fill: true,
        borderWidth: 3,
      },
    ],
  };

  const barData = {
    labels: ZONE_OPTIONS.slice(1),
    datasets: [
      {
        label: "Pressure PSI",
        data: ZONE_OPTIONS.slice(1).map((z) => {
          const arr = filtered.filter((r) => r.zone === z);
          return arr.length ? parseFloat((arr.reduce((s, r) => s + r.pressure, 0) / arr.length).toFixed(1)) : 0;
        }),
        backgroundColor: ["#f97316", "#3b82f6", "#f97316", "#3b82f6"],
        borderRadius: 8,
        barThickness: 28,
      },
    ],
  };

  const donutData = {
    labels: ["Active", "Warning", "Critical", "Maintenance"],
    datasets: [
      {
        data: [
          filtered.filter((r) => r.status === "Active").length,
          filtered.filter((r) => r.status === "Warning").length,
          filtered.filter((r) => r.status === "Critical").length,
          filtered.filter((r) => r.status === "Maintenance").length,
        ],
        backgroundColor: ["#2563eb", "#f97316", "#dc2626", "#475569"],
        hoverOffset: 14,
        borderWidth: 0,
      },
    ],
  };

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#0f172a",
        titleColor: "#f8fafc",
        bodyColor: "#e2e8f0",
        borderColor: "#334155",
        borderWidth: 1,
        cornerRadius: 10,
        padding: 12,
      },
    },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-100">
      <div className="flex min-h-screen">
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Header */}
          <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 xl:gap-6">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    className="lg:hidden shrink-0 p-2.5 rounded-xl border border-slate-200 bg-white shadow-sm text-slate-700 hover:bg-slate-50"
                    aria-label="Open menu"
                  >
                    <Menu className="w-5 h-5" />
                  </button>

                  <a href="#" className="flex items-center gap-3 group min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-orange-500 shadow-lg shadow-orange-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                      <Zap className="text-white w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h1 className="font-extrabold text-xl tracking-tight leading-none text-slate-900 truncate">IIOT Dashboard</h1>
                      <p className="text-[11px] font-medium text-slate-500 truncate">Sensor Analytics • MQTT / InfluxDB / PostgreSQL</p>
                    </div>
                  </a>
                </div>

                <div className="hidden lg:inline-flex flex-wrap items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 shadow-sm w-full sm:w-auto">
                    <input
                      type="date"
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                      className="bg-transparent text-sm font-medium focus:outline-none w-full sm:w-28 lg:w-32 text-slate-700"
                    />
                    <span className="text-slate-300 hidden sm:inline">→</span>
                    <input
                      type="date"
                      value={end}
                      onChange={(e) => setEnd(e.target.value)}
                      className="bg-transparent text-sm font-medium focus:outline-none w-full sm:w-28 lg:w-32 text-slate-700 hidden sm:block"
                    />
                  </div>

                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-sm font-medium rounded-xl px-3 py-2 shadow-sm focus:ring-2 focus:ring-blue-400/40 focus:outline-none text-slate-700 w-full sm:w-auto"
                  >
                    {ZONE_OPTIONS.map((z) => <option key={z} value={z}>{z}</option>)}
                  </select>

                  <button
                    onClick={() => alert("Future: Subscribe to MQTT broker topic umakan/sensors/+/telemetry")}
                    className="flex items-center gap-2 bg-gradient-to-br from-pink-500 to-orange-500 hover:brightness-110 text-white text-sm font-extrabold px-4 py-2.5 rounded-xl shadow-lg shadow-pink-600/20 active:scale-95 transition w-full sm:w-auto"
                    title="MQTT Connector (Future)"
                  >
                    <Wifi className="w-4 h-4" /> MQTT
                  </button>
                </div>
              </div>
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 space-y-8 lg:space-y-10 w-full">
            {/* Architecture Notice */}
            <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-orange-50 border border-blue-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div className="bg-white p-2.5 rounded-xl shadow-sm w-fit">
                <Database className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">Pipeline Ready</h3>
                <p className="text-sm text-slate-600 font-medium">
                  Default dataset loaded. Future integration: <strong>MQTT Broker</strong> → <strong>InfluxDB</strong> (time-series) + <strong>PostgreSQL</strong> (device registry).
                </p>
              </div>
            </div>

            {/* KPIs */}
            <section>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
                {kpis.map((k, i) => (
                  <article
                    key={i}
                    className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xl shadow-slate-100 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-500 to-orange-400 opacity-80" />
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-[11px] font-extrabold tracking-widest uppercase text-slate-400">{k.label}</span>
                      <div className={`p-2 rounded-full ${k.color}`}><k.Icon className="w-4 h-4" /></div>
                    </div>
                    <div className="font-mono text-3xl font-extrabold text-slate-900 mb-3">{k.value}</div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${k.up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {k.up ? "↑" : "↓"} {Math.abs(Number(k.trend)).toFixed(1)}%
                      </span>
                      <span className="text-xs font-medium text-slate-400">{k.sub}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Charts */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-4 shadow-xl shadow-slate-100">
                <div className="flex items-center justify-between mb-4 gap-2">
                  <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Temperature Trend</h3>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">Live</span>
                </div>
                <div className="h-64 sm:h-72">
                  <Line data={lineData} options={{ ...chartOpts, scales: { y: { grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#64748b" }, title: { display: true, text: "°C", color: "#64748b" } }, x: { grid: { display: false }, ticks: { color: "#64748b", maxRotation: 30, minRotation: 30 } } }, animation: { duration: 1000, easing: "easeOutQuart" } }} />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-4 shadow-xl shadow-slate-100">
                <div className="flex items-center justify-between mb-4 gap-2">
                  <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Pressure by Zone</h3>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 shrink-0">Avg</span>
                </div>
                <div className="h-64 sm:h-72">
                  <Bar data={barData} options={{ ...chartOpts, scales: { y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#64748b" }, title: { display: true, text: "PSI", color: "#64748b" } }, x: { grid: { display: false }, ticks: { color: "#64748b" } } }, animation: { duration: 1000, easing: "easeOutQuart" } }} />
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-4 shadow-xl shadow-slate-100 md:col-span-2 xl:col-span-1">
                <div className="flex items-center justify-between mb-4 gap-2">
                  <h3 className="font-extrabold text-base sm:text-lg tracking-tight">Status Distribution</h3>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 shrink-0">Real-time</span>
                </div>
                <div className="h-64 sm:h-72 flex items-center justify-center">
                  <Doughnut data={donutData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "#475569", font: { size: 11 }, padding: 12, usePointStyle: true, pointStyle: "circle" } }, tooltip: { backgroundColor: "#0f172a", titleColor: "#f8fafc", bodyColor: "#e2e8f0", borderColor: "#334155", borderWidth: 1, cornerRadius: 8, padding: 10, callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw}` } } }, animation: { animateScale: true, animateRotate: true, duration: 900 } }} />
                </div>
              </div>
            </section>

            {/* Table */}
            <section>
              <div className="bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-100 overflow-hidden">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-extrabold text-xl tracking-tight">Sensor Log</h2>
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="Search sensor / zone / status"
                      className="pl-9 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400/40 w-full text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left" aria-label="Sensor data">
                    <thead className="text-[10px] sm:text-[11px] font-extrabold uppercase text-slate-500 bg-slate-50 border-b border-slate-200">
                      <tr>
                        {[
                          { key: "time", label: "Time" },
                          { key: "zone", label: "Zone" },
                          { key: "sensorId", label: "Sensor ID" },
                          { key: "temp", label: "Temp (°C)" },
                          { key: "pressure", label: "Pressure (PSI)" },
                          { key: "status", label: "Status" },
                        ].map(({ key, label }) => (
                          <th key={key} onClick={() => { setSortCol(key as any); setSortDir((d) => d === "asc" ? "desc" : "asc"); }} className="px-4 sm:px-6 py-3 cursor-pointer hover:text-blue-600 select-none whitespace-nowrap">
                            {label} <ArrowUpDown className="inline w-3 h-3 ml-1 opacity-60" />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sorted.map((r, i) => (
                        <tr key={i} className="hover:bg-blue-50/40 transition-colors">
                          <td className="px-4 sm:px-6 py-3 font-medium text-slate-700 whitespace-nowrap">{r.time.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                          <td className="px-4 sm:px-6 py-3 whitespace-nowrap">{r.zone}</td>
                          <td className="px-4 sm:px-6 py-3 font-mono font-bold text-blue-700 whitespace-nowrap">{r.sensorId}</td>
                          <td className="px-4 sm:px-6 py-3 font-mono whitespace-nowrap">{r.temp}°C</td>
                          <td className="px-4 sm:px-6 py-3 font-mono whitespace-nowrap">{r.pressure} PSI</td>
                          <td className="px-4 sm:px-6 py-3 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${STATUS_COLORS[r.status]}`}>{r.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </main>

          <footer className="bg-gradient-to-br from-pink-900 to-orange-950 text-white border-t border-white/10">
            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
              <h2 className="font-bold text-lg tracking-tight">Umakan Technologies</h2>
              <h3 className="font-medium text-sm">Demo Dash</h3>
              <p className="text-xs text-orange-200 font-medium">Automation Sensor Analytics — MQTT / InfluxDB / PostgreSQL</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}