'use client'

import { useMemo } from 'react'
import { Flame, Gauge, ShieldAlert, ShieldCheck, Siren } from 'lucide-react'
import { TransactionsTable } from '@/components/monitoring/transactions-table'
import { useSentinelData } from '@/components/providers/data-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { StatCard } from '@/components/shared/stat-card'
import { RISK_META } from '@/lib/risk'

export function AlertsView() {
  const { records, stats } = useSentinelData()
  const alerts = useMemo(() => records.filter((record) => record.risk === 'high'), [records])
  const all = stats.all

  const { highAverage, critical } = useMemo(() => {
    let sum = 0
    let criticalCount = 0
    for (const record of alerts) {
      sum += record.probability
      if (record.probability >= 0.9) criticalCount++
    }
    return { highAverage: alerts.length ? sum / alerts.length : 0, critical: criticalCount }
  }, [alerts])

  return (
    <>
      <PageHeader
        eyebrow="Alerts"
        title="High-Risk Alerts"
        description="Transactions scoring 70% or higher. These should be declined and escalated to the fraud operations team."
      />

      {all.total === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={Siren}
            title="No data has been scored yet"
            description="High-risk alerts are raised automatically once live predictions or uploaded records are available."
            actions={[
              { href: '/predict', label: 'Analyze a transaction', primary: true },
              { href: '/upload', label: 'Upload dataset' },
            ]}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active alerts" value={alerts.length} icon={ShieldAlert} tone="high" share={all.total ? alerts.length / all.total : 0} hint={`${((alerts.length / all.total) * 100).toFixed(2)}% of scored transactions`} />
            <StatCard label="Critical (≥ 90%)" value={critical} icon={Flame} tone="high" share={alerts.length ? critical / alerts.length : 0} hint="Highest-confidence fraud signals" />
            <StatCard label="Avg. alert probability" value={alerts.length ? highAverage : null} format="percent" icon={Gauge} tone="medium" share={highAverage} hint="Mean score within the high-risk band" />
            <StatCard label="Peak probability" value={all.max} format="percent" icon={Siren} tone="primary" share={all.max} hint="Highest score across all records" />
          </div>

          <div className="flex gap-3 rounded-xl border border-risk-high/25 bg-risk-high/[0.06] p-4">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-risk-high" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-risk-high">Recommended action: {RISK_META.high.actionTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-foreground/80">{RISK_META.high.action}</p>
            </div>
          </div>

          {alerts.length === 0 ? (
            <div className="glass-card">
              <EmptyState
                icon={ShieldCheck}
                title="No high-risk transactions"
                description="Every scored transaction is below the 70% threshold. Keep monitoring medium-risk activity for review."
                actions={[{ href: '/monitoring', label: 'Open monitoring' }]}
              />
            </div>
          ) : (
            <TransactionsTable records={alerts} lockRisk="high" exportName="sentinel-high-risk-alerts.csv" />
          )}
        </div>
      )}
    </>
  )
}
