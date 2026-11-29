'use client'

import Link from 'next/link'
import { useBackendHealth } from '@/hooks/use-backend-health'
import { cn } from '@/lib/utils'

const STATUS_COPY = {
  online: { label: 'Backend online', short: 'Online', dot: 'bg-risk-low', text: 'text-risk-low', ring: 'border-risk-low/25 bg-risk-low/8' },
  offline: { label: 'Backend offline', short: 'Offline', dot: 'bg-risk-high', text: 'text-risk-high', ring: 'border-risk-high/25 bg-risk-high/8' },
  unconfigured: {
    label: 'API not configured',
    short: 'Not configured',
    dot: 'bg-risk-medium',
    text: 'text-risk-medium',
    ring: 'border-risk-medium/25 bg-risk-medium/8',
  },
  checking: { label: 'Checking backend', short: 'Checking', dot: 'bg-muted-foreground', text: 'text-muted-foreground', ring: 'border-border bg-secondary/60' },
} as const

function StatusDot({ status }: { status: keyof typeof STATUS_COPY }) {
  const copy = STATUS_COPY[status]
  return (
    <span className="relative flex size-2">
      {status === 'online' && <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-60', copy.dot)} />}
      <span className={cn('relative inline-flex size-2 rounded-full', copy.dot, status === 'checking' && 'animate-pulse')} />
    </span>
  )
}

export function BackendStatusPill() {
  const { status, health } = useBackendHealth()
  const copy = STATUS_COPY[status]
  return (
    <Link
      href="/system"
      className={cn(
        'hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/40 md:flex',
        copy.ring,
      )}
      aria-label={`${copy.label}. View system information.`}
    >
      <StatusDot status={status} />
      <span className={copy.text}>{copy.short}</span>
      {status === 'online' && health?.latencyMs !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground">{health.latencyMs}ms</span>
      )}
    </Link>
  )
}

export function BackendStatusCard() {
  const { status, health } = useBackendHealth()
  const copy = STATUS_COPY[status]
  return (
    <Link
      href="/system"
      className="block rounded-xl border border-sidebar-border bg-gradient-to-br from-primary/10 via-transparent to-cyan/5 p-3 transition-colors hover:border-primary/35"
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">ML Backend</span>
        <StatusDot status={status} />
      </div>
      <p className={cn('mt-1.5 text-sm font-medium', copy.text)}>{copy.label}</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {status === 'online' && health?.latencyMs !== undefined ? `FastAPI · ${health.latencyMs}ms response` : 'FastAPI · /predict'}
      </p>
    </Link>
  )
}
