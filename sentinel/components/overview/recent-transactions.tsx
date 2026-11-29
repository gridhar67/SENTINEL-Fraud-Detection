'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye } from 'lucide-react'
import { useSentinelData } from '@/components/providers/data-provider'
import { Panel } from '@/components/shared/panel'
import { ProbabilityBar, RiskBadge, SourceBadge } from '@/components/shared/risk-badge'
import { TransactionDrawer } from '@/components/shared/transaction-drawer'
import type { TxRecord } from '@/lib/types'

export function RecentTransactions({ className }: { className?: string }) {
  const { records } = useSentinelData()
  const [selected, setSelected] = useState<TxRecord | null>(null)
  const rows = records.slice(0, 8)

  return (
    <Panel
      title="Recent transactions"
      description="Latest live predictions first, followed by imported records"
      className={className}
      bodyClassName="p-0"
      actions={
        <Link href="/monitoring" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          View all <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-border/70 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
              <th scope="col" className="px-5 py-3 font-semibold">Transaction</th>
              <th scope="col" className="px-5 py-3 font-semibold">Probability</th>
              <th scope="col" className="px-5 py-3 font-semibold">Risk</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Details</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {rows.map((record) => (
              <tr key={`${record.source}-${record.id}-${record.line ?? ''}`} className="transition-colors hover:bg-primary/[0.04]">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono">{record.id}</span>
                    <SourceBadge source={record.source} />
                  </div>
                </td>
                <td className="px-5 py-3"><ProbabilityBar probability={record.probability} risk={record.risk} /></td>
                <td className="px-5 py-3"><RiskBadge risk={record.risk} /></td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(record)}
                    className="inline-flex size-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    aria-label={`View details for ${record.id}`}
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TransactionDrawer record={selected} onClose={() => setSelected(null)} />
    </Panel>
  )
}
