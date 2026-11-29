'use client'

import Link from 'next/link'
import { ArrowRight, BrainCircuit, ChartPie, Database, Gauge, ShieldAlert, ShieldCheck, ShieldQuestion, Upload } from 'lucide-react'
import { ProbabilityTrendLine, RiskDoughnut, RiskLegend } from '@/components/charts'
import { useSentinelData } from '@/components/providers/data-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { StatCard } from '@/components/shared/stat-card'
import { formatInteger } from '@/lib/risk'
import { PredictionActivity } from './prediction-activity'
import { RecentTransactions } from './recent-transactions'

export function OverviewView() {
  const { stats, trends, predictions, dataset } = useSentinelData()
  const all = stats.all
  const hasData = all.total > 0
  const share = (count: number) => (all.total ? count / all.total : 0)
  const trend = predictions.length >= 2 || !dataset ? trends.model : trends.upload

  return (
    <>
      <PageHeader
        eyebrow="Command center"
        title="Fraud Intelligence Overview"
        description="A real-time view of every transaction scored by your IEEE-CIS fraud detection model and every prediction record you import."
        actions={
          <>
            <Link
              href="/upload"
              className="flex h-10 items-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium transition-colors hover:border-primary/40"
            >
              <Upload className="size-4" aria-hidden="true" />
              Upload dataset
            </Link>
            <Link
              href="/predict"
              className="flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-primary to-[#2f7cf0] px-4 text-sm font-medium text-white shadow-[0_8px_24px_-8px_rgb(57_139_255_/_0.7)] transition-all hover:brightness-110"
            >
              <BrainCircuit className="size-4" aria-hidden="true" />
              Analyze transaction
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total transactions"
          value={hasData ? all.total : null}
          icon={Database}
          tone="primary"
          share={hasData ? 1 : null}
          hint={`${formatInteger(stats.model.total)} live · ${formatInteger(stats.upload.total)} imported`}
        />
        <StatCard label="High risk" value={hasData ? all.high : null} icon={ShieldAlert} tone="high" share={share(all.high)} hint={`${(share(all.high) * 100).toFixed(2)}% · probability ≥ 70%`} />
        <StatCard label="Medium risk" value={hasData ? all.medium : null} icon={ShieldQuestion} tone="medium" share={share(all.medium)} hint={`${(share(all.medium) * 100).toFixed(2)}% · 30% – 70%`} />
        <StatCard label="Low risk" value={hasData ? all.low : null} icon={ShieldCheck} tone="low" share={share(all.low)} hint={`${(share(all.low) * 100).toFixed(2)}% · below 30%`} />
        <StatCard label="Avg. fraud probability" value={hasData ? all.average : null} format="percent" icon={Gauge} tone="cyan" share={hasData ? all.average : null} hint="Mean across all records" />
      </div>

      {!hasData ? (
        <div className="glass-card mt-6">
          <EmptyState
            icon={ChartPie}
            title="Your intelligence dashboard is ready"
            description="No statistics are shown until real data exists. Run a live prediction against the ML model or upload your submission CSV to bring this dashboard to life."
            actions={[
              { href: '/predict', label: 'Run first prediction', primary: true },
              { href: '/upload', label: 'Upload submission CSV' },
            ]}
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <Panel title="Fraud probability mix" description="Share of transactions in each risk band">
              <div className="mx-auto h-56 max-w-[240px]">
                <RiskDoughnut stats={all} />
              </div>
              <div className="mt-6">
                <RiskLegend stats={all} />
              </div>
            </Panel>

            <Panel
              title="Transaction probability trend"
              description={trend.description}
              className="xl:col-span-2"
              actions={
                <Link href="/analytics" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  Full analytics <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              }
            >
              {trend.values.length > 0 ? (
                <div className="h-[340px]">
                  <ProbabilityTrendLine series={trend} />
                </div>
              ) : (
                <EmptyState compact icon={BrainCircuit} title="No trend yet" description="Trend data appears after your first live prediction." />
              )}
            </Panel>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <RecentTransactions className="xl:col-span-2" />
            <PredictionActivity />
          </div>
        </>
      )}
    </>
  )
}
