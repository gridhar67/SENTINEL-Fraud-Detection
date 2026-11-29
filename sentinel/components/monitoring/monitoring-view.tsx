'use client'

import { useSearchParams } from 'next/navigation'
import { Activity } from 'lucide-react'
import { useSentinelData } from '@/components/providers/data-provider'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { formatInteger } from '@/lib/risk'
import { TransactionsTable } from './transactions-table'

export function MonitoringView() {
  const searchParams = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const { records, predictions, dataset } = useSentinelData()

  return (
    <>
      <PageHeader
        eyebrow="Monitoring"
        title="Transaction Monitoring"
        description="Inspect every scored transaction — live predictions from the ML model and imported prediction data — with search, filtering, sorting and export."
        actions={
          records.length > 0 && (
            <div className="flex gap-2 text-xs">
              <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-primary">
                {formatInteger(predictions.length)} live
              </span>
              {dataset && (
                <span className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-muted-foreground">
                  {formatInteger(dataset.records.length)} imported
                </span>
              )}
            </div>
          )
        }
      />
      {records.length === 0 ? (
        <div className="glass-card">
          <EmptyState
            icon={Activity}
            title="No transactions to monitor yet"
            description="Analyse a transaction with the ML model or upload your prediction CSV to populate the monitoring table."
            actions={[
              { href: '/predict', label: 'Analyze a transaction', primary: true },
              { href: '/upload', label: 'Upload dataset' },
            ]}
          />
        </div>
      ) : (
        <TransactionsTable key={query} records={records} initialQuery={query} />
      )}
    </>
  )
}
