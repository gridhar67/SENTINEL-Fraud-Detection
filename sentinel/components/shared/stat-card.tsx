'use client'

import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AnimatedNumber, type NumberFormat } from './animated-number'

const TONES = {
  primary: { icon: 'text-primary bg-primary/12 ring-primary/25', glow: 'from-primary/18', bar: 'bg-primary' },
  cyan: { icon: 'text-cyan bg-cyan/12 ring-cyan/25', glow: 'from-cyan/15', bar: 'bg-cyan' },
  low: { icon: 'text-risk-low bg-risk-low/12 ring-risk-low/25', glow: 'from-risk-low/14', bar: 'bg-risk-low' },
  medium: { icon: 'text-risk-medium bg-risk-medium/12 ring-risk-medium/25', glow: 'from-risk-medium/14', bar: 'bg-risk-medium' },
  high: { icon: 'text-risk-high bg-risk-high/12 ring-risk-high/25', glow: 'from-risk-high/14', bar: 'bg-risk-high' },
} as const

export type StatTone = keyof typeof TONES

export function StatCard({
  label,
  value,
  format = 'integer',
  icon: Icon,
  tone = 'primary',
  hint,
  share,
}: {
  label: string
  value: number | null
  format?: NumberFormat
  icon: LucideIcon
  tone?: StatTone
  hint?: string
  /** Optional 0–1 share rendered as a progress bar. */
  share?: number | null
}) {
  const styles = TONES[tone]
  const hasValue = value !== null

  return (
    <div className="glass-card glass-card-hover group overflow-hidden p-5">
      <div
        className={cn('pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-gradient-radial bg-gradient-to-br to-transparent opacity-80 blur-2xl', styles.glow)}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-lg ring-1', styles.icon)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="relative mt-3 text-3xl font-semibold tracking-tight">
        {hasValue ? <AnimatedNumber value={value} format={format} /> : <span className="text-muted-foreground/50">—</span>}
      </p>
      <div className="relative mt-3 h-1 overflow-hidden rounded-full bg-muted">
        {hasValue && share !== undefined && share !== null && (
          <div
            className={cn('h-full rounded-full transition-[width] duration-1000 ease-out', styles.bar)}
            style={{ width: `${Math.max(2, Math.min(100, share * 100))}%` }}
          />
        )}
        {!hasValue && <div className="animate-shimmer h-full w-full" />}
      </div>
      <p className="relative mt-2.5 text-xs text-muted-foreground">{hasValue ? hint : 'Awaiting data'}</p>
    </div>
  )
}
