'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useSentinelData } from '@/components/providers/data-provider'
import { formatCompact } from '@/lib/risk'
import { cn } from '@/lib/utils'
import { Logo } from './logo'
import { isActivePath, NAV_SECTIONS } from './nav-items'
import { BackendStatusCard } from './backend-status'

interface SidebarContentProps {
  collapsed?: boolean
  onToggle?: () => void
  onNavigate?: () => void
}

export function SidebarContent({ collapsed = false, onToggle, onNavigate }: SidebarContentProps) {
  const pathname = usePathname()
  const { stats } = useSentinelData()

  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 items-center border-b border-sidebar-border', collapsed ? 'justify-center px-2' : 'justify-between px-5')}>
        <Link href="/" onClick={onNavigate} aria-label="SENTINEL overview" className="rounded-lg">
          <Logo collapsed={collapsed} />
        </Link>
      </div>

      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mb-6 last:mb-0">
            {!collapsed && (
              <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground/70 uppercase">
                {section.title}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => {
                const active = isActivePath(pathname, item.href)
                const Icon = item.icon
                const showAlertCount = item.href === '/alerts' && stats.all.high > 0
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                        collapsed && 'justify-center px-0',
                        active
                          ? 'bg-gradient-to-r from-primary/20 to-primary/5 text-foreground shadow-[inset_0_0_0_1px_rgb(57_139_255_/_0.25)]'
                          : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                      )}
                    >
                      {active && (
                        <span
                          className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-gradient-to-b from-primary to-cyan"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        className={cn('size-[18px] shrink-0 transition-colors', active ? 'text-primary' : 'group-hover:text-cyan')}
                        aria-hidden="true"
                      />
                      {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
                      {showAlertCount && !collapsed && (
                        <span className="ml-auto rounded-full bg-risk-high/15 px-2 py-0.5 text-[10px] font-semibold text-risk-high tabular-nums">
                          {formatCompact(stats.all.high)}
                        </span>
                      )}
                      {showAlertCount && collapsed && (
                        <span className="absolute top-1.5 right-2 size-2 rounded-full bg-risk-high" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        {!collapsed && <BackendStatusCard />}
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
              collapsed && 'justify-center px-0',
            )}
          >
            {collapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
            {!collapsed && 'Collapse sidebar'}
          </button>
        )}
      </div>
    </div>
  )
}

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden border-r border-sidebar-border bg-sidebar/85 backdrop-blur-xl transition-[width] duration-300 ease-out lg:block',
        collapsed ? 'w-[76px]' : 'w-64',
      )}
    >
      <SidebarContent collapsed={collapsed} onToggle={onToggle} />
    </aside>
  )
}
