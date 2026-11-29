'use client'

import { Braces, Cpu, Database, RefreshCw, Server, ShieldCheck, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useSentinelData } from '@/components/providers/data-provider'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { useBackendHealth } from '@/hooks/use-backend-health'
import { API_URL, PREDICT_ENDPOINT } from '@/lib/api'
import { formatInteger, formatTime, RISK_META } from '@/lib/risk'
import { cn } from '@/lib/utils'

const REQUEST_EXAMPLE = `{
  "TransactionAmt": 150,
  "card1": 10000,
  "card2": 300,
  "card3": 150,
  "card5": 226
}`

const RESPONSE_EXAMPLE = `{
  "Prediction": 0,
  "Result": "Genuine Transaction",
  "Fraud_Probability": 0.025
}`

const STATUS_STYLES = {
  online: { label: 'Online', className: 'text-risk-low', dot: 'bg-risk-low' },
  offline: { label: 'Unreachable', className: 'text-risk-high', dot: 'bg-risk-high' },
  unconfigured: { label: 'Not configured', className: 'text-risk-medium', dot: 'bg-risk-medium' },
  checking: { label: 'Checking…', className: 'text-muted-foreground', dot: 'bg-muted-foreground' },
} as const

export function SystemView() {
  const { health, status, isChecking, recheck } = useBackendHealth()
  const { predictions, dataset, clearPredictions } = useSentinelData()
  const style = STATUS_STYLES[status]

  return (
    <>
      <PageHeader
        eyebrow="System"
        title="System Information"
        description="Backend configuration, API contract and risk policy used by SENTINEL."
        actions={
          <button
            type="button"
            onClick={() => {
              recheck()
              toast.info('Re-checking backend connection')
            }}
            className="flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium transition-colors hover:border-primary/40"
          >
            <RefreshCw className={cn('size-4', isChecking && 'animate-spin')} aria-hidden="true" />
            Test connection
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Backend" description="FastAPI inference service" className="xl:col-span-2">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-secondary/50 p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground"><Server className="size-3.5" aria-hidden="true" />Connection</dt>
              <dd className={cn('mt-2 flex items-center gap-2 text-sm font-semibold', style.className)}>
                <span className={cn('size-2 rounded-full', style.dot, status === 'online' && 'animate-pulse')} aria-hidden="true" />
                {style.label}
                {health?.latencyMs !== undefined && status === 'online' && <span className="font-mono text-xs font-normal text-muted-foreground">{health.latencyMs} ms</span>}
              </dd>
              {health && <p className="mt-1 text-xs text-muted-foreground">Last checked {formatTime(health.checkedAt)}</p>}
            </div>
            <div className="rounded-xl border border-border bg-secondary/50 p-4">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground"><Cpu className="size-3.5" aria-hidden="true" />Base URL</dt>
              <dd className="mt-2 truncate font-mono text-sm" title={API_URL || undefined}>{API_URL || 'NEXT_PUBLIC_API_URL not set'}</dd>
              <p className="mt-1 text-xs text-muted-foreground">From NEXT_PUBLIC_API_URL</p>
            </div>
            <div className="rounded-xl border border-border bg-secondary/50 p-4 sm:col-span-2">
              <dt className="flex items-center gap-2 text-xs text-muted-foreground"><Braces className="size-3.5" aria-hidden="true" />Prediction endpoint</dt>
              <dd className="mt-2 flex items-center gap-2 font-mono text-sm">
                <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-semibold text-primary">POST</span>
                <span className="truncate">{PREDICT_ENDPOINT || '${NEXT_PUBLIC_API_URL}/predict'}</span>
              </dd>
            </div>
          </dl>
          {status === 'unconfigured' && (
            <p className="mt-4 rounded-lg border border-risk-medium/25 bg-risk-medium/[0.06] p-3 text-xs leading-relaxed text-foreground/80">
              Set <code className="font-mono">NEXT_PUBLIC_API_URL</code> to your deployed FastAPI base URL in the project&apos;s environment variables (Vars in v0 settings, or Vercel project settings). Ensure the API enables CORS for this site&apos;s origin.
            </p>
          )}
        </Panel>

        <Panel title="Session data" description="Held in memory for this browser session">
          <dl className="flex flex-col divide-y divide-border">
            <div className="flex justify-between py-2.5 text-sm"><dt className="text-muted-foreground">Live predictions</dt><dd className="font-mono tabular-nums">{formatInteger(predictions.length)}</dd></div>
            <div className="flex justify-between py-2.5 text-sm"><dt className="text-muted-foreground">Imported records</dt><dd className="font-mono tabular-nums">{formatInteger(dataset?.records.length ?? 0)}</dd></div>
            <div className="flex justify-between gap-3 py-2.5 text-sm"><dt className="text-muted-foreground">Dataset</dt><dd className="truncate">{dataset?.meta.fileName ?? '—'}</dd></div>
          </dl>
          <button
            type="button"
            disabled={predictions.length === 0}
            onClick={() => {
              clearPredictions()
              toast.success('Live prediction history cleared')
            }}
            className="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium text-muted-foreground transition-colors hover:border-risk-high/50 hover:text-risk-high disabled:pointer-events-none disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Clear prediction history
          </button>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Request body" description="Exact field names sent to /predict">
          <pre className="overflow-x-auto rounded-lg border border-border bg-background/70 p-4 font-mono text-xs leading-relaxed text-cyan">{REQUEST_EXAMPLE}</pre>
        </Panel>
        <Panel title="Response body" description="Fields read from the backend">
          <pre className="overflow-x-auto rounded-lg border border-border bg-background/70 p-4 font-mono text-xs leading-relaxed text-primary">{RESPONSE_EXAMPLE}</pre>
        </Panel>
        <Panel title="Risk policy" description="Thresholds applied to fraud probability">
          <ul className="flex flex-col gap-3">
            {(['low', 'medium', 'high'] as const).map((risk) => {
              const meta = RISK_META[risk]
              return (
                <li key={risk} className={cn('rounded-lg border p-3', meta.border, meta.bg)}>
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn('font-semibold', meta.text)}>{meta.label}</span>
                    <span className="font-mono text-xs text-muted-foreground">{meta.range}</span>
                  </div>
                  <p className="mt-1 text-xs text-foreground/80">{meta.actionTitle}</p>
                </li>
              )
            })}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: 'No simulated predictions', body: 'Every live score comes directly from your FastAPI model response.' },
          { icon: Database, title: 'Client-side CSV parsing', body: 'Uploaded datasets never leave your browser.' },
          { icon: Cpu, title: 'IEEE-CIS feature set', body: 'TransactionAmt, card1, card2, card3, card5.' },
        ].map((item) => (
          <div key={item.title} className="glass-card glass-card-hover flex gap-3 p-4">
            <item.icon className="mt-0.5 size-5 shrink-0 text-cyan" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
