'use client'

import { Copy, FileSpreadsheet, ShieldCheck, ShieldAlert, ShieldQuestion, X } from 'lucide-react'
import { toast } from 'sonner'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useSentinelData } from '@/components/providers/data-provider'
import { formatDateTime, formatPercent, RISK_META } from '@/lib/risk'
import type { TxRecord } from '@/lib/types'
import { cn } from '@/lib/utils'
import { RiskBadge, SourceBadge } from './risk-badge'
import { RiskGauge } from './risk-gauge'

const RISK_ICONS = { low: ShieldCheck, medium: ShieldQuestion, high: ShieldAlert }

function Row({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={cn('text-right font-medium', mono && 'font-mono tabular-nums')}>{value}</dd>
    </div>
  )
}

export function TransactionDrawer({ record, onClose }: { record: TxRecord | null; onClose: () => void }) {
  const { dataset } = useSentinelData()
  const meta = record ? RISK_META[record.risk] : null
  const Icon = record ? RISK_ICONS[record.risk] : ShieldCheck

  const copyJson = async () => {
    if (!record) return
    const payload =
      record.source === 'model'
        ? { request: record.input, response: record.response }
        : { TransactionID: record.id, isFraud: record.probability }
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2))
      toast.success('Copied to clipboard')
    } catch {
      toast.error('Clipboard access was blocked by the browser')
    }
  }

  return (
    <Sheet open={record !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 border-border bg-popover/95 p-0 backdrop-blur-xl data-[side=right]:sm:max-w-md"
      >
        {record && meta && (
          <div className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-5">
              <div className="min-w-0">
                <SourceBadge source={record.source} />
                <SheetTitle className="mt-2 truncate font-mono text-lg font-semibold">{record.id}</SheetTitle>
                <SheetDescription className="mt-1 text-xs text-muted-foreground">
                  {record.source === 'model' ? 'Prediction returned by the FastAPI ML model' : 'Imported prediction data from uploaded CSV'}
                </SheetDescription>
              </div>
              <SheetClose
                className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Close details"
              >
                <X className="size-4" aria-hidden="true" />
              </SheetClose>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="glass-card p-5">
                <RiskGauge probability={record.probability} size="sm" />
                <div className="mt-2 text-center">
                  <p className={cn('text-3xl font-semibold tabular-nums', meta.text)}>{formatPercent(record.probability, 2)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {record.source === 'model' ? 'Fraud probability' : 'Uploaded isFraud score'}
                  </p>
                  <RiskBadge risk={record.risk} className="mt-3" />
                </div>
              </div>

              <div className={cn('mt-4 flex gap-3 rounded-xl border p-4', meta.border, meta.bg)}>
                <Icon className={cn('mt-0.5 size-5 shrink-0', meta.text)} aria-hidden="true" />
                <div>
                  <p className={cn('text-sm font-semibold', meta.text)}>{meta.actionTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/80">{meta.action}</p>
                </div>
              </div>

              <h3 className="mt-6 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Details</h3>
              <dl className="mt-2 divide-y divide-border">
                <Row label="Status" value={meta.status} />
                <Row label="Risk band" value={meta.range} />
                {record.source === 'model' && record.response && (
                  <>
                    <Row label="Model result" value={record.response.Result} />
                    <Row label="Prediction class" value={record.response.Prediction} mono />
                    {record.createdAt && <Row label="Analysed at" value={formatDateTime(record.createdAt)} />}
                    {record.latencyMs !== undefined && <Row label="API latency" value={`${record.latencyMs} ms`} mono />}
                  </>
                )}
                {record.source === 'upload' && (
                  <>
                    <Row label="Source file" value={<span className="inline-flex items-center gap-1.5"><FileSpreadsheet className="size-3.5 text-muted-foreground" aria-hidden="true" />{dataset?.meta.fileName ?? '—'}</span>} />
                    {record.line && <Row label="CSV line" value={record.line.toLocaleString('en-US')} mono />}
                  </>
                )}
              </dl>

              {record.input && (
                <>
                  <h3 className="mt-6 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">Request features</h3>
                  <dl className="mt-2 divide-y divide-border">
{Object.entries(record.input).map(([key, value]) => (
<Row
    key={key}
    label={key}
    value={
      value !== null && typeof value === 'object'
        ? JSON.stringify(value)
        : String(value ?? '—')
    }
    mono
  />
))}
                  </dl>
                </>
              )}
            </div>

            <div className="border-t border-border px-6 py-4">
              <button
                type="button"
                onClick={copyJson}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-secondary/70 text-sm font-medium transition-colors hover:border-primary/40"
              >
                <Copy className="size-4" aria-hidden="true" />
                Copy record as JSON
              </button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
