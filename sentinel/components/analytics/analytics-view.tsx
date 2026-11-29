'use client'

import { useState } from 'react'
import { ChartPie, Flame, Gauge, Percent, ShieldAlert, TrendingUp } from 'lucide-react'
import { ProbabilityHistogram, ProbabilityTrendLine, RiskDistributionBar, RiskDoughnut, RiskLegend } from '@/components/charts'
import { useSentinelData } from '@/components/providers/data-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { RiskGauge } from '@/components/shared/risk-gauge'
import { StatCard } from '@/components/shared/stat-card'
import { formatPercent, getRiskLevel, RISK_META } from '@/lib/risk'
import type { RecordSource } from '@/lib/types'
import { cn } from '@/lib/utils'

type Scope = 'all' | RecordSource

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'all', label: 'All data' },
  { value: 'model', label: 'Live model' },
  { value: 'upload', label: 'Imported CSV' },
]

export function AnalyticsView() {
  const { stats, trends } = useSentinelData()
  const [scope, setScope] = useState<Scope>('all')
  const current = stats[scope]
  const trend = scope === 'upload' ? trends.upload : scope === 'model' ? trends.model : stats.model.total >= 2 || stats.upload.total === 0 ? trends.model : trends.upload
  const hasAny = stats.all.total > 0
  const highShare = current.total ? current.high / current.total : 0
  const avgRisk = getRiskLevel(current.average)

  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Fraud Analytics"
        description="Risk distribution, probability trends and concentration metrics computed directly from your scored transactions."
        actions={
          hasAny && (
            <div role="group" aria-label="Data scope" className="flex rounded-lg border border-border bg-secondary/60 p-1">
              {SCOPES.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={scope === option.value}
                  disabled={stats[option.value].total === 0}
                  onClick={() => setScope(option.value)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                    scope === option.value ? 'bg-primary/20 text-foreground shadow-[inset_0_0_0_1px_rgb(57_139_255_/_0.35)]' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )
        }
      />

      {!hasAny ? (
        <div className="glass-card">
          <EmptyState
            icon={ChartPie}
            title="No analytics available yet"
            description="Charts are generated only from real records. Run live predictions or upload your submission CSV to begin."
            actions={[
              { href: '/upload', label: 'Upload dataset', primary: true },
              { href: '/predict', label: 'Analyze a transaction' },
            ]}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="High-risk transactions" value={current.high} icon={ShieldAlert} tone="high" share={highShare} hint={`${formatPercent(highShare, 2)} of ${scope === 'all' ? 'all' : 'scoped'} records`} />
            <StatCard label="High-risk rate" value={highShare} format="percent" icon={Percent} tone="medium" share={highShare} hint="Share scoring ≥ 70%" />
            <StatCard label="Peak probability" value={current.max} format="percent" icon={Flame} tone="high" share={current.max} hint={`Minimum ${formatPercent(current.min, 2)}`} />
            <StatCard label="Scored records" value={current.total} icon={TrendingUp} tone="primary" share={1} hint="Records in current scope" />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Panel title="Risk classification" description="Animated breakdown by risk band">
              <div className="mx-auto h-56 max-w-[240px]">
                <RiskDoughnut key={scope} stats={current} />
              </div>
              <div className="mt-6"><RiskLegend stats={current} /></div>
            </Panel>

            <Panel title="Average probability indicator" description="Mean fraud probability in this scope">
              <div className="flex h-full flex-col justify-center">
                <RiskGauge key={scope} probability={current.average} />
                <div className="mt-2 text-center">
                  <p className={cn('text-4xl font-semibold tabular-nums', RISK_META[avgRisk].text)}>{formatPercent(current.average, 2)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Average sits in the {RISK_META[avgRisk].label.toLowerCase()} band</p>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: 'Min', value: current.min },
                    { label: 'Avg', value: current.average },
                    { label: 'Max', value: current.max },
                  ].map((item) => (
                    <div key={item.label} className="rounded-lg border border-border bg-secondary/50 py-2.5">
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">{item.label}</p>
                      <p className="mt-0.5 font-mono text-sm tabular-nums">{formatPercent(item.value, 2)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Panel>

            <Panel title="Risk distribution" description="Transaction count per risk band">
              <div className="h-[320px]"><RiskDistributionBar key={scope} stats={current} /></div>
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Fraud probability trend" description={trend.description}>
              {trend.values.length > 0 ? (
                <div className="h-[300px]"><ProbabilityTrendLine series={trend} /></div>
              ) : (
                <EmptyState compact icon={Gauge} title="No trend data in this scope" description="Run live predictions to build a model trend." />
              )}
            </Panel>
            <Panel title="Probability histogram" description="Distribution of scores in 5% bins">
              <div className="h-[300px]"><ProbabilityHistogram key={scope} stats={current} /></div>
            </Panel>
          </div>
        </div>
      )}
    </>
  )
}
