"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Database, Wifi, Activity, Menu, X } from "lucide-react";
import { useState } from "react";

const items = [
  { href: "/", label: "Demo - Dashboard ", icon: Activity, color: "text-blue-600 bg-blue-50" },
  { href: "/dashboard2", label: "Dashboard  — Sensor", icon: Wifi, color: "text-orange-600 bg-orange-50" },
  { href: "/dashboard1", label: "Dashboard  — Devices", icon: Database, color: "text-blue-600 bg-blue-50" },
  { href: "/dashboard3", label: "Dashboard  — MQTT", icon: LayoutDashboard, color: "text-orange-600 bg-orange-50" },
];

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setOpen(!open)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 bg-white border border-slate-200 rounded-xl shadow-xl text-blue-700"
        aria-label="Menu"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-63 bg-white border-r border-slate-200 shadow-2xl lg:shadow-none transition-transform duration-300 ease-in-out lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="flex items-center gap-3 px-6 py-5.5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-sky-200 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-base leading-none text-slate-900">Custom Dashboard</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Automate, Innovate</p>
          </div>
        </div>

        <nav className="px-4 py-6 space-y-1" aria-label="Dashboards">
          {items.map((it) => {
            const active = path === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition ${active ? "bg-blue-50 text-blue-700 ring-1 ring-blue-100" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
              >
                <span className={`p-1.5 rounded-lg ${it.color}`}><it.icon className="w-4 h-4" /></span>
                <span className="flex-1">{it.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-gradient-to-br from-sky-500 to-sky-200 text-white shadow-xl">
          <p className="text-[11px] font-bold uppercase opacity-90 mb-1">Pipeline</p>
          <div className="flex gap-2 text-xs font-semibold">
            <span>MQTT</span><span>/</span><span>InfluxDB</span><span>/</span><span>PostgreSQL</span>
          </div>
        </div>
      </aside>
    </>
  );
}