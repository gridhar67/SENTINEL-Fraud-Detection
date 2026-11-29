'use client'
import { Clock, Activity } from 'lucide-react'
import { RiskBadge } from '@/components/shared/risk-badge'
import { formatPercent, formatTime } from '@/lib/risk'
import type { TxRecord } from '@/lib/types'
export function PredictionActivity({
  predictions,
}: {
  predictions: TxRecord[]
}) {
  if (!predictions || predictions.length === 0) {
    return (
      <div className="glass-card flex min-h-40 flex-col items-center justify-center gap-3 p-6 text-center">
        <Activity className="size-8 text-muted-foreground" />
        <p className="text-sm font-medium">No recent predictions</p>
        <p className="text-xs text-muted-foreground">
          Your transaction analysis results will appear here.
        </p>
      </div>
    )
  }

  return (
    <section className="glass-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          Recent Prediction Activity
        </h2>
        <span className="text-xs text-muted-foreground">
          {predictions.length} records
        </span>
      </div>

      <div className="mt-4 flex flex-col divide-y divide-border/60">
        {predictions.slice(0, 5).map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-sm">
                Transaction ID: {item.input?.TransactionID ?? item.id}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.response?.Result ?? 'Risk classification'} ·{' '}
                {formatPercent(item.probability, 2)}
              </p>

              <div className="mt-2 flex items-center gap-2">
                <RiskBadge risk={item.risk} />

                {item.createdAt && (
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="size-3" />
                    {formatTime(item.createdAt)}
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <p className="font-mono text-sm font-semibold">
                {formatPercent(item.probability, 2)}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Fraud probability
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}