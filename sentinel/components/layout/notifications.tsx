'use client'

import Link from 'next/link'
import { Popover } from '@base-ui/react/popover'
import { Bell, BellOff, FileSpreadsheet, ShieldAlert } from 'lucide-react'
import { useSentinelData } from '@/components/providers/data-provider'
import { formatCompact, formatInteger, formatPercent, formatTime } from '@/lib/risk'

export function Notifications() {
  const { predictions, dataset, stats } = useSentinelData()
  const liveAlerts = predictions.filter((record) => record.risk === 'high').slice(0, 4)
  const uploadHigh = stats.upload.high
  const count = stats.all.high

  return (
    <Popover.Root>
      <Popover.Trigger
        className="relative flex size-10 items-center justify-center rounded-lg border border-border bg-secondary/60 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground data-[popup-open]:border-primary/50 data-[popup-open]:text-foreground"
        aria-label={count > 0 ? `Notifications, ${count} high-risk transactions` : 'Notifications'}
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-risk-high px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-background">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={10} className="z-50">
          <Popover.Popup className="w-[min(22rem,calc(100vw-2rem))] origin-[var(--transform-origin)] rounded-xl border border-border bg-popover/95 p-0 shadow-2xl backdrop-blur-xl transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <Popover.Title className="text-sm font-semibold">Risk notifications</Popover.Title>
              <span className="text-xs text-muted-foreground">{formatInteger(count)} high-risk</span>
            </div>
            {count === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-8 text-center">
                <BellOff className="size-6 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-medium">No high-risk activity</p>
                <Popover.Description className="text-xs text-muted-foreground">
                  Alerts appear here when a prediction or uploaded record scores 70% or higher.
                </Popover.Description>
              </div>
            ) : (
              <ul className="max-h-80 divide-y divide-border overflow-y-auto">
                {liveAlerts.map((record) => (
                  <li key={record.id} className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-risk-high/12 text-risk-high">
                      <ShieldAlert className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">
                        {record.id} · <span className="text-risk-high">{formatPercent(record.probability)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Live model prediction{record.createdAt ? ` at ${formatTime(record.createdAt)}` : ''}
                      </p>
                    </div>
                  </li>
                ))}
                {dataset && uploadHigh > 0 && (
                  <li className="flex items-start gap-3 px-4 py-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-risk-medium/12 text-risk-medium">
                      <FileSpreadsheet className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{formatCompact(uploadHigh)} high-risk uploaded records</p>
                      <p className="truncate text-xs text-muted-foreground">From {dataset.meta.fileName}</p>
                    </div>
                  </li>
                )}
              </ul>
            )}
            <div className="border-t border-border p-2">
              <Popover.Close
                render={
                  <Link
                    href="/alerts"
                    className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                  />
                }
                nativeButton={false}
              >
                View all high-risk alerts
              </Popover.Close>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
