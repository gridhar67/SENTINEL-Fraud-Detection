'use client'

import {
  AlertOctagon,
  BrainCircuit,
  Clock,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Zap,
} from 'lucide-react'

import { RiskBadge } from '@/components/shared/risk-badge'
import { RiskGauge } from '@/components/shared/risk-gauge'
type ApiErrorKind=
|'config'
|'timeout'
|'invalid'
|'http'
|'network'
import {
  formatPercent,
  formatTime,
  RISK_COLORS,
  RISK_META,
} from '@/lib/risk'
import type { PredictionInput, TxRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

export type ResultState =
  | { status: 'idle' }
  | { status: 'loading'; input: PredictionInput }
  | { status: 'success'; record: TxRecord }
  | { status: 'error'; message: string; kind: ApiErrorKind; input: PredictionInput }

const RISK_ICONS = {
  low: ShieldCheck,
  medium: ShieldQuestion,
  high: ShieldAlert,
}

export function PredictionResult({
  state,
  history,
  onRetry,
}: {
  state: ResultState
  history: TxRecord[]
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-live="polite"
        aria-busy={state.status === 'loading'}
        className="glass-card min-h-[420px] overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-500"
      >
        {state.status === 'idle' && <IdleState />}
        {state.status === 'loading' && <LoadingState />}
        {state.status === 'error' && (
          <ErrorState message={state.message} kind={state.kind} onRetry={onRetry} />
        )}
        {state.status === 'success' && <SuccessState record={state.record} />}
      </section>

      {history.length > 0 && <SessionHistory history={history} />}
    </div>
  )
}

function IdleState() {
  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-5 p-8 text-center">
      <div className="relative flex size-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-primary/20" />
        <span className="absolute inset-3 rounded-full border border-dashed border-cyan/25 motion-safe:animate-[spin_18s_linear_infinite]" />
        <span className="absolute inset-7 rounded-full bg-primary/15 blur-md" />
        <BrainCircuit className="relative size-9 text-cyan" />
      </div>

      <div className="max-w-sm">
        <p className="text-base font-semibold">Awaiting transaction</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Submit a transaction ID and existing fraud probability to view its risk classification.
        </p>
      </div>

      <div className="flex gap-2 text-[11px]">
        {(['low', 'medium', 'high'] as const).map((risk) => (
          <span key={risk} className="flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-muted-foreground">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: RISK_COLORS[risk] }}
            />
            {RISK_META[risk].short} {RISK_META[risk].range.toLowerCase()}
          </span>
        ))}
      </div>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="relative flex size-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full border-2 border-primary/15" />
        <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-primary border-r-cyan" />
        <span className="absolute inset-4 animate-ping rounded-full bg-primary/15" />
        <BrainCircuit className="relative size-8 text-cyan" />
      </div>

      <div>
        <p className="text-base font-semibold">Analyzing transaction</p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Waiting for the FastAPI response…
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-2">
        {['Sending transaction data', 'Classifying risk', 'Preparing result'].map((step, i) => (
          <div key={step} className="flex items-center gap-3 text-xs text-muted-foreground">
            <span
              className="size-1.5 animate-pulse rounded-full bg-cyan"
              style={{ animationDelay: `${i * 200}ms` }}
            />
            {step}
            <span className="animate-shimmer ml-auto h-1 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ErrorState({
  message,
  kind,
  onRetry,
}: {
  message: string
  kind: ApiErrorKind
  onRetry?: () => void
}) {
  const title =
    kind === 'config'
      ? 'Backend URL not configured'
      : kind === 'timeout'
        ? 'Request timed out'
        : kind === 'invalid'
          ? 'Unexpected response format'
          : kind === 'http'
            ? 'Backend returned an error'
            : 'Backend unreachable'

  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-5 p-8 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl border border-risk-high/30 bg-risk-high/10">
        <AlertOctagon className="size-7 text-risk-high" />
      </div>

      <div className="max-w-md">
        <p className="text-base font-semibold">{title}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>

        {kind === 'config' && (
          <p className="mt-3 rounded-lg border border-border bg-secondary/60 px-3 py-2 font-mono text-xs text-foreground/80">
            NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
          </p>
        )}
      </div>

      {onRetry && kind !== 'config' && (
        <button
          type="button"
          onClick={onRetry}
          className="flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium hover:border-primary/40"
        >
          <RotateCcw className="size-4" />
          Retry request
        </button>
      )}
    </div>
  )
}

function SuccessState({ record }: { record: TxRecord }) {
  const meta = RISK_META[record.risk]
  const Icon = RISK_ICONS[record.risk]
  const response = record.response!

  return (
    <div key={record.id} className="flex flex-col animate-in fade-in zoom-in-95 duration-500">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 px-6 py-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Risk analysis result
          </p>
          <p className="mt-0.5 font-mono text-sm">{record.id}</p>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Zap className="size-3.5 text-cyan" />
            {record.latencyMs} ms
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" />
            {record.createdAt ? formatTime(record.createdAt) : ''}
          </span>
        </div>
      </div>

      <div className="relative px-6 pt-6">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-40 blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center top, ${RISK_COLORS[record.risk]}55, transparent 70%)`,
          }}
        />

        <RiskGauge probability={record.probability} />

        <div className="relative -mt-2 text-center">
          <p className={cn('text-5xl font-semibold tracking-tight tabular-nums', meta.text)}>
            {formatPercent(record.probability, 2)}
          </p>
          <p className="mt-1 text-xs tracking-wide text-muted-foreground uppercase">
            Existing fraud probability
          </p>
        </div>
      </div>

      <div className="grid gap-3 p-6 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-secondary/50 p-4">
          <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
            Risk classification
          </p>
          <div className="mt-2">
            <RiskBadge risk={record.risk} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{meta.range}</p>
        </div>

        <div className="rounded-xl border border-border bg-secondary/50 p-4">
          <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
            Transaction details
          </p>
          <p className="mt-2 text-sm font-semibold">
            ID: {response.TransactionID}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {response.Message}
          </p>
        </div>

        <div className={cn('flex gap-3 rounded-xl border p-4 sm:col-span-2', meta.border, meta.bg)}>
          <Icon className={cn('mt-0.5 size-5 shrink-0', meta.text)} />
          <div>
            <p className={cn('text-sm font-semibold', meta.text)}>
              Recommended action: {meta.actionTitle}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground/80">
              {meta.action}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SessionHistory({ history }: { history: TxRecord[] }) {
  return (
    <section className="glass-card p-5">
      <h2 className="text-sm font-semibold">Session predictions</h2>

      <ul className="mt-3 flex flex-col divide-y divide-border/60">
        {history.slice(0, 5).map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="font-mono">{item.id}</p>
              <p className="truncate text-xs text-muted-foreground">
                Transaction ID: {item.input?.TransactionID}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tabular-nums">
                {formatPercent(item.probability, 2)}
              </span>
              <RiskBadge risk={item.risk} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}