/* eslint-disable @typescript-eslint/no-explicit-any */
// lib/dashboards.ts
import { LayoutDashboard, Zap, Thermometer, AlertTriangle, BarChart3 } from 'lucide-react'

export type DashboardConfig = {
  id: string
  label: string
  href: string
  icon: any
  group: string
  badge?: string
  color: string // blue or orange accent
}

export const DASHBOARDS: DashboardConfig[] = [
  { id: 'overview', label: 'Dashboard 1 - Overview', href: '/dashboard-1', icon: LayoutDashboard, group: 'Main', badge: 'Live', color: '#255EF7' },
  { id: 'energy', label: 'Dashboard 2 - Energy', href: '/dashboard-2', icon: Zap, group: 'Analytics', color: '#FF6A1A' },
  { id: 'environment', label: 'Dashboard 3 - Environment', href: '/dashboard-3', icon: Thermometer, group: 'Analytics', color: '#255EF7' },
  { id: 'alerts', label: 'Dashboard 4 - Alerts', href: '/dashboard-4', icon: AlertTriangle, group: 'Operations', badge: '7', color: '#FF6A1A' },
]

export const GROUPS = ["Main", "Analytics", "Operations"]