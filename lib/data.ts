// lib/data.ts
// FUTURE: Replace with InfluxDB query (time-series) + PostgreSQL registry query
// MQTT integration point: subscribe to topic "umakan/sensors/+/telemetry"

export interface SensorRow {
  time: Date;
  zone: string;
  sensorId: string;
  temp: number;
  pressure: number;
  status: "Active" | "Warning" | "Critical" | "Maintenance";
}

const ZONES = ["Assembly A", "Assembly B", "Packaging", "Quality Control"];
const SENSORS = ["T-401", "P-102", "V-77", "H-09", "T-298", "P-304", "V-12", "H-55"];
const STATUSES = ["Active", "Warning", "Critical", "Maintenance"] as const;

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function getDefaultData(startStr = "2024-05-01", endStr = "2024-05-07", zoneFilter = "All"): SensorRow[] {
  const s = new Date(startStr + "T00:00:00");
  const e = new Date(endStr + "T00:00:00");
  const out: SensorRow[] = [];
  const steps = 72;

  for (let i = 0; i < steps; i++) {
    const d = new Date(s.getTime() + (i / steps) * (e.getTime() - s.getTime()));
    const zone = zoneFilter === "All" ? ZONES[Math.floor(Math.random() * ZONES.length)] : zoneFilter;
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];

    // Simulated telemetry (will come from InfluxDB / MQTT eventually)
    out.push({
      time: d,
      zone,
      sensorId: SENSORS[Math.floor(Math.random() * SENSORS.length)],
      temp: parseFloat((22 + rand(0, 26)).toFixed(1)),
      pressure: parseFloat((35 + rand(0, 45)).toFixed(1)),
      status,
    });
  }

  out.sort((a, b) => a.time.getTime() - b.time.getTime());
  return out;
}

export const ZONE_OPTIONS = ["All", ...ZONES];
export const STATUS_COLORS = {
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Warning: "bg-amber-50 text-amber-700 border-amber-200",
  Critical: "bg-rose-50 text-rose-700 border-rose-200",
  Maintenance: "bg-slate-100 text-slate-600 border-slate-200",
};