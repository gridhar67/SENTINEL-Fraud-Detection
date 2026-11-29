import { Activity, BrainCircuit, ChartPie, Info, LayoutDashboard, TriangleAlert, Upload, type LucideIcon } from 'lucide-react'

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Intelligence',
    items: [
      { href: '/', label: 'Overview', icon: LayoutDashboard },
      { href: '/predict', label: 'AI Transaction Prediction', icon: BrainCircuit },
      { href: '/monitoring', label: 'Transaction Monitoring', icon: Activity },
      { href: '/analytics', label: 'Fraud Analytics', icon: ChartPie },
      { href: '/alerts', label: 'High-Risk Alerts', icon: TriangleAlert },
    ],
  },
  {
    title: 'Data & System',
    items: [
      { href: '/upload', label: 'Dataset Upload', icon: Upload },
      { href: '/system', label: 'System Information', icon: Info },
    ],
  },
]

export function isActivePath(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}
