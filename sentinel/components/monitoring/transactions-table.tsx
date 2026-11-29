'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download, Eye, Search, SearchX } from 'lucide-react'
import { toast } from 'sonner'
import { ProbabilityBar, RiskBadge, SourceBadge, StatusLabel } from '@/components/shared/risk-badge'
import { TransactionDrawer } from '@/components/shared/transaction-drawer'
import { exportRecordsCsv } from '@/lib/csv'
import { formatInteger } from '@/lib/risk'
import type { RecordSource, RiskLevel, TxRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

type SortKey = 'id' | 'probability'
type SortDir = 'asc' | 'desc'
type RiskFilter = 'all' | RiskLevel
type SourceFilter = 'all' | RecordSource

const PAGE_SIZES = [10, 25, 50, 100]
const RISK_FILTERS: { value: RiskFilter; label: string; dot?: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High', dot: 'bg-risk-high' },
  { value: 'medium', label: 'Medium', dot: 'bg-risk-medium' },
  { value: 'low', label: 'Low', dot: 'bg-risk-low' },
]

export function TransactionsTable({
  records,
  initialQuery = '',
  lockRisk,
  exportName = 'sentinel-transactions.csv',
}: {
  records: TxRecord[]
  initialQuery?: string
  /** When set, the risk filter is fixed (e.g. the alerts page). */
  lockRisk?: RiskLevel
  exportName?: string
}) {
  const [query, setQuery] = useState(initialQuery)
  const [risk, setRisk] = useState<RiskFilter>(lockRisk ?? 'all')
  const [source, setSource] = useState<SourceFilter>('all')
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir } | null>(lockRisk ? { key: 'probability', dir: 'desc' } : null)
  const [pageSize, setPageSize] = useState(25)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<TxRecord | null>(null)
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  const hasModel = useMemo(() => records.some((record) => record.source === 'model'), [records])
  const hasUpload = useMemo(() => records.some((record) => record.source === 'upload'), [records])

  const filtered = useMemo(() => {
    const result = records.filter(
      (record) =>
        (risk === 'all' || record.risk === risk) &&
        (source === 'all' || record.source === source) &&
        (!deferredQuery || record.id.toLowerCase().includes(deferredQuery)),
    )
    if (sort) {
      const factor = sort.dir === 'asc' ? 1 : -1
      result.sort((a, b) =>
        sort.key === 'probability' ? (a.probability - b.probability) * factor : (a.idNum - b.idNum) * factor,
      )
    }
    return result
  }, [records, risk, source, deferredQuery, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
  const rangeStart = filtered.length === 0 ? 0 : currentPage * pageSize + 1
  const rangeEnd = Math.min(filtered.length, (currentPage + 1) * pageSize)

  const toggleSort = (key: SortKey) => {
    setPage(0)
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: 'desc' }
      if (current.dir === 'desc') return { key, dir: 'asc' }
      return null
    })
  }

  const onExport = () => {
    if (filtered.length === 0) {
      toast.error('Nothing to export', { description: 'Adjust your filters to include at least one transaction.' })
      return
    }
    exportRecordsCsv(filtered, exportName)
    toast.success(`Exported ${formatInteger(filtered.length)} transactions`, { description: exportName })
  }

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sort?.key !== column) return <ArrowUpDown className="size-3.5 opacity-50" aria-hidden="true" />
    return sort.dir === 'asc' ? <ArrowUp className="size-3.5 text-primary" aria-hidden="true" /> : <ArrowDown className="size-3.5 text-primary" aria-hidden="true" />
  }

  const ariaSort = (column: SortKey) => (sort?.key === column ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')

  return (
    <div className="glass-card overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-500">
      <div className="flex flex-col gap-3 border-b border-border/70 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor="table-search" className="sr-only">
            Search by transaction ID
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="table-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(0)
            }}
            placeholder="Search transaction ID…"
            className="field-input h-10 pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!lockRisk && (
            <div role="group" aria-label="Filter by risk level" className="flex rounded-lg border border-border bg-secondary/60 p-1">
              {RISK_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={risk === filter.value}
                  onClick={() => {
                    setRisk(filter.value)
                    setPage(0)
                  }}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                    risk === filter.value ? 'bg-primary/20 text-foreground shadow-[inset_0_0_0_1px_rgb(57_139_255_/_0.35)]' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {filter.dot && <span className={cn('size-1.5 rounded-full', filter.dot)} aria-hidden="true" />}
                  {filter.label}
                </button>
              ))}
            </div>
          )}

          {hasModel && hasUpload && (
            <>
              <label htmlFor="source-filter" className="sr-only">
                Filter by source
              </label>
              <select
                id="source-filter"
                value={source}
                onChange={(event) => {
                  setSource(event.target.value as SourceFilter)
                  setPage(0)
                }}
                className="h-9 rounded-lg border border-border bg-secondary/60 px-3 text-xs font-medium text-foreground focus-visible:border-primary focus-visible:outline-none"
              >
                <option value="all">All sources</option>
                <option value="model">Live model</option>
                <option value="upload">Imported CSV</option>
              </select>
            </>
          )}

          <button
            type="button"
            onClick={onExport}
            className="flex h-9 items-center gap-2 rounded-lg border border-border bg-secondary/60 px-3 text-xs font-medium transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <Download className="size-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-border/70 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
              <th scope="col" aria-sort={ariaSort('id')} className="px-5 py-3 font-semibold">
                <button type="button" onClick={() => toggleSort('id')} className="flex items-center gap-1.5 hover:text-foreground">
                  Transaction ID <SortIcon column="id" />
                </button>
              </th>
              <th scope="col" aria-sort={ariaSort('probability')} className="px-5 py-3 font-semibold">
                <button type="button" onClick={() => toggleSort('probability')} className="flex items-center gap-1.5 hover:text-foreground">
                  Fraud probability <SortIcon column="probability" />
                </button>
              </th>
              <th scope="col" className="px-5 py-3 font-semibold">Risk level</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {pageRows.map((record) => (
              <tr key={`${record.source}-${record.id}-${record.line ?? ''}`} className="group transition-colors hover:bg-primary/[0.04]">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm">{record.id}</span>
                    <SourceBadge source={record.source} />
                  </div>
                </td>
                <td className="px-5 py-3">
                  <ProbabilityBar probability={record.probability} risk={record.risk} />
                </td>
                <td className="px-5 py-3">
                  <RiskBadge risk={record.risk} />
                </td>
                <td className="px-5 py-3">
                  <StatusLabel risk={record.risk} />
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(record)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors group-hover:border-primary/40 hover:text-foreground"
                    aria-label={`View details for ${record.id}`}
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {pageRows.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">No matching transactions</p>
            <p className="text-xs text-muted-foreground">Try a different search term or risk filter.</p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-border/70 px-5 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite">
          Showing <span className="font-medium text-foreground tabular-nums">{formatInteger(rangeStart)}–{formatInteger(rangeEnd)}</span> of{' '}
          <span className="font-medium text-foreground tabular-nums">{formatInteger(filtered.length)}</span>
          {filtered.length !== records.length && <> (filtered from {formatInteger(records.length)})</>}
        </p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2">
            Rows
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(0)
              }}
              className="h-8 rounded-md border border-border bg-secondary/60 px-2 text-xs text-foreground focus-visible:border-primary focus-visible:outline-none"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <span className="tabular-nums">
            Page {formatInteger(currentPage + 1)} / {formatInteger(pageCount)}
          </span>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className="flex size-8 items-center justify-center rounded-md border border-border transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount - 1, currentPage + 1))}
              disabled={currentPage >= pageCount - 1}
              className="flex size-8 items-center justify-center rounded-md border border-border transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <TransactionDrawer record={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
