"use client";

import React, { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import { Calendar, Moon, Sun, Zap, Search, ArrowUpDown, Activity, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/UniversalSidebar";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend);

interface SensorData {
  id: string;
  segment: string;
  type: string;
  value: number;
  timestamp: string;
}

const initialData: SensorData[] = [
  { id: "SEN-001", segment: "Factory Floor", type: "Temperature", value: 24.5, timestamp: "2025-01-27 09:14" },
  { id: "SEN-002", segment: "Warehouse", type: "Humidity", value: 52, timestamp: "2025-01-27 09:12" },
  { id: "SEN-003", segment: "R&D Lab", type: "Temperature", value: 21.8, timestamp: "2025-01-27 09:10" },
  { id: "SEN-004", segment: "Office", type: "Air Quality", value: 87, timestamp: "2025-01-27 09:08" },
  { id: "SEN-005", segment: "Factory Floor", type: "Energy", value: 32.4, timestamp: "2025-01-27 09:05" },
  { id: "SEN-006", segment: "Warehouse", type: "Temperature", value: 19.2, timestamp: "2025-01-27 09:01" },
  { id: "SEN-007", segment: "R&D Lab", type: "Humidity", value: 41, timestamp: "2025-01-27 08:58" },
  { id: "SEN-008", segment: "Office", type: "Temperature", value: 22.3, timestamp: "2025-01-27 08:55" },
];

export default function AutomationDashboard() {
  const [data, setData] = useState<SensorData[]>(initialData);
  const [segmentFilter, setSegmentFilter] = useState("");
  const [startDate, setStartDate] = useState("2025-01-20");
  const [endDate, setEndDate] = useState("2025-01-27");
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof SensorData; direction: "asc" | "desc" } | null>(null);

  const filteredData = useMemo(() => {
    let result = [...data];
    if (segmentFilter) result = result.filter((i) => i.segment === segmentFilter);
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter((i) => i.id.toLowerCase().includes(term) || i.segment.toLowerCase().includes(term) || i.type.toLowerCase().includes(term));
    }
    if (sortConfig) {
      result.sort((a, b) => {
        const av = a[sortConfig.key];
        const bv = b[sortConfig.key];
        if (av < bv) return sortConfig.direction === "asc" ? -1 : 1;
        if (av > bv) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }
    return result;
  }, [data, segmentFilter, searchTerm, sortConfig]);

  const avgTemp = useMemo(() => {
    const temps = filteredData.filter((d) => d.type === "Temperature");
    return temps.length ? (temps.reduce((s, d) => s + d.value, 0) / temps.length).toFixed(1) : "23.8";
  }, [filteredData]);

  const lineChartData = {
    labels: ["Jan 20", "Jan 21", "Jan 22", "Jan 23", "Jan 24", "Jan 25", "Jan 26", "Jan 27"],
    datasets: [
      {
        label: "Avg Temperature",
        data: [22.4, 23.1, 22.8, 24.5, 23.9, 24.2, 23.8, 23.5],
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.1)",
        tension: 0.4,
        borderWidth: 3,
        pointBackgroundColor: "#2563eb",
        pointBorderColor: "#fff",
      },
    ],
  };

  const barChartData = {
    labels: ["Factory Floor", "Warehouse", "R&D Lab", "Office", "library"],
    datasets: [
      {
        label: "Energy (kWh)",
        data: [68, 45, 32, 39, 50],
        backgroundColor: ["#2563eb", "#f97316", "#3b82f6", "#ec4899", "#700f99"],
        borderRadius: 6,
      },
    ],
  };

  const donutChartData = {
    labels: ["Temperature", "Humidity", "Air Quality", "Energy"],
    datasets: [
      {
        data: [35, 28, 22, 15],
        backgroundColor: ["#2563eb", "#10b981", "#f59e0b", "#ec4899"],
        borderWidth: 0,
        hoverOffset: 10,
      },
    ],
  };

  const handleSort = (key: keyof SensorData) => {
    setSortConfig((curr) => {
      if (curr?.key === key) return { key, direction: curr.direction === "asc" ? "desc" : "asc" };
      return { key, direction: "asc" };
    });
  };

  return (
    <div className={`bg-slate-950 text-white min-h-screen transition-colors duration-300 font-sans selection:bg-blue-100`}> 

      <div className="flex min-h-screen">
        <Sidebar />

        {/* Main */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {/* Header */}
          <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-500 px-4 py-3 lg:px-7 lg:py-5">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-4">
                  <h1 className="text-xl lg:text-2xl font-bold ml-15 md:ml-0 tracking-tight text-slate-900 dark:text-white"> Sensor Dashboard</h1>
                  <span className=" px-4 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-extrabold border border-emerald-100 dark:border-emerald-700">Online</span>
                </div>
                <p className="text-xs tracking-wider text-zinc-200 ml-15 md:ml-0">Demo Dashboard</p>
              </div>

              <div className="hidden md:inline-flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-500 rounded-xl px-3 py-2 shadow-sm">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-sm font-medium focus:outline-none text-slate-800 dark:text-slate-200 w-32" />
                  <span className="text-slate-300">→</span>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-sm font-medium focus:outline-none text-slate-800 dark:text-slate-200 w-32" />
                </div>

                <select
                  value={segmentFilter}
                  onChange={(e) => setSegmentFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-500 text-sm font-medium rounded-xl px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40 text-slate-800 dark:text-slate-200"
                >
                  <option value="">All Segments</option>
                  <option>Factory Floor</option>
                  <option>Warehouse</option>
                  <option>R&D Lab</option>
                  <option>Office</option>
                </select>

                <button
                  onClick={() => setDarkMode((d) => !d)}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-500 shadow-sm hover:scale-105 transition"
                  aria-label="Toggle theme"
                >
                  {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-400" />}
                </button>
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-6 lg:px-7 py-8 space-y-10">

            {/* KPIs */}
            <section aria-label="KPIs">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { title: "Avg Temperature", val: `${avgTemp}°C`, sub: "Live sensor mean", trend: "+4.8%", up: true, Icon: Activity, accent: "from-blue-500 to-blue-700" },
                  { title: "Energy Load", val: "68 kWh", sub: "Factory Floor peak", trend: "-2.1%", up: false, Icon: Zap, accent: "from-orange-400 to-rose-500" },
                  { title: "Active Sensors", val: "42", sub: "Online now", trend: "+3", up: true, Icon: ShieldCheck, accent: "from-emerald-400 to-emerald-600" },
                  { title: "Air Quality Avg", val: "87%", sub: "Office segment", trend: "+1.2%", up: true, Icon: Activity, accent: "from-blue-400 to-indigo-500" },
                ].map((k, i) => (
                  <article key={i} className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none hover:-translate-y-1 transition-all">
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${k.accent} opacity-90 rounded-t-full`} />
                    <div className="flex items-start justify-between mb-5">
                      <span className="text-[11px] font-bold tracking-widest uppercase text-slate-400 dark:text-slate-400">{k.title}</span>
                      <div className={`p-2 rounded-xl bg-gradient-to-br ${k.accent} text-white shadow-md`}><k.Icon className="w-4 h-4" /></div>
                    </div>
                    <div className="font-mono text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{k.val}</div>
                    <div className="flex items-center gap-2 mt-4">
                      <span className={`text-[11px] font-bold px-3 py-0.5 rounded-full ${k.up ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-700/10 dark:text-emerald-300" : "bg-rose-50 text-rose-700 dark:bg-rose-600/20 dark:text-rose-400"}`}>{k.up ? "↑" : "↓"} {k.trend}</span>
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-400">{k.sub}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Charts */}
            <section aria-label="Charts">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none">
                  <h3 className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">Temperature Trend</h3>
                  <p className="text-sm font-medium text-slate-400 mb-6">7-day rolling average from inbound sensors</p>
                  <div className="h-72 lg:h-80">
                    <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: false, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#64748b" } }, x: { grid: { display: false }, ticks: { color: "#64748b" } } } }} />
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none">
                  <h3 className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">Sensor Distribution</h3>
                  <p className="text-sm font-medium text-slate-400 mb-4">By measurement type</p>
                  <div className="h-72 flex items-center justify-center">
                    <Doughnut data={donutChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom", labels: { color: "#475569", font: { size: 12 }, padding: 16, usePointStyle: true, pointStyle: "circle" } } } }} />
                  </div>
                </div>

                <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-3xl p-6 shadow-xl shadow-slate-200/40 dark:shadow-none">
                  <h3 className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">Energy Consumption by Segment</h3>
                  <p className="text-sm font-medium text-slate-400 mb-6">kWh per zone • Blue & Orange theme data</p>
                  <div className="h-80">
                    <Bar data={barChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: "rgba(148,163,184,0.1)" }, ticks: { color: "#64748b" } }, x: { grid: { display: false }, ticks: { color: "#64748b" } } } }} />
                  </div>
                </div>
              </div>
            </section>

            {/* Table */}
            <section aria-label="Sensor log">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden">
                <div className="p-5 lg:p-6 border-b border-slate-200 dark:border-slate-600 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h2 className="font-extrabold text-2xl tracking-tight text-slate-900 dark:text-white">Sensor Readings</h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Sortable • Filterable • Live from MQTT / InfluxDB</p>
                  </div>
                  <div className="relative w-full lg:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                    <input
                      type="text"
                      placeholder="Search sensor, zone, type..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2.5 w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400/40 text-slate-900 dark:text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left" aria-label="Sensor data">
                    <thead className="text-[11px] font-extrabold uppercase text-slate-400 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        {[
                          { key: "id", label: "Sensor ID" },
                          { key: "segment", label: "Segment" },
                          { key: "type", label: "Type" },
                          { key: "value", label: "Value" },
                        ].map(({ key, label }) => (
                          <th key={key} onClick={() => handleSort(key as keyof SensorData)} className="px-5 py-3.5 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap select-none">
                            {label} <ArrowUpDown className="inline w-3 h-3 ml-1 opacity-90" />
                          </th>
                        ))}
                        <th className="px-5 py-3.5 whitespace-nowrap">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                      {filteredData.map((row, i) => (
                        <tr key={i} className="hover:bg-blue-50/40 dark:hover:bg-white/5 transition-colors">
                          <td className="px-5 py-3.5 font-mono font-bold text-blue-700 dark:text-blue-300 whitespace-nowrap">{row.id}</td>
                          <td className="px-5 py-3.5 whitespace-nowrap">{row.segment}</td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border ${row.type === "Temperature" ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300" : row.type === "Energy" ? "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300" : "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"}`}>
                              {row.type}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 font-mono whitespace-nowrap">{row.value}</td>
                          <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400 whitespace-nowrap text-xs">{row.timestamp}</td>
                        </tr>
                      ))}
                      {filteredData.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-5 py-10 text-center text-slate-400 font-medium">No records match filters.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
          <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]/40 py-4 px-4 text-center text-xs font-medium text-slate-400">
        Umakan Technologies — Automation Sensor Dashboard • Simulated data
      </footer>
        </main>
        
      </div>
    </div>
  );
}