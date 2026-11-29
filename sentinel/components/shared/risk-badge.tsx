import { BrainCircuit, FileSpreadsheet } from 'lucide-react'
import { RISK_COLORS, RISK_META } from '@/lib/risk'
import type { RecordSource, RiskLevel } from '@/lib/types'
import { cn } from '@/lib/utils'

export function RiskBadge({ risk, className }: { risk: RiskLevel; className?: string }) {
  const meta = RISK_META[risk]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        meta.bg,
        meta.border,
        meta.text,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  )
}

export function StatusLabel({ risk }: { risk: RiskLevel }) {
  const meta = RISK_META[risk]
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap text-foreground/90">
      <span className={cn('size-2 rounded-sm', meta.dot)} aria-hidden="true" />
      {meta.status}
    </span>
  )
}

export function SourceBadge({ source, className }: { source: RecordSource; className?: string }) {
  const isModel = source === 'model'
  const Icon = isModel ? BrainCircuit : FileSpreadsheet
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap uppercase',
        isModel ? 'bg-primary/12 text-primary' : 'bg-muted text-muted-foreground',
        className,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {isModel ? 'Live model' : 'Imported'}
    </span>
  )
}

export function ProbabilityBar({ probability, risk }: { probability: number; risk: RiskLevel }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div
          className="h-full rounded-full"
          style={{ width: `${Math.max(2, probability * 100)}%`, backgroundColor: RISK_COLORS[risk] }}
        />
      </div>
      <span className="font-mono text-sm tabular-nums">{(probability * 100).toFixed(2)}%</span>
    </div>
  )
}
