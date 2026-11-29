import { ShieldHalf } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ collapsed = false, className }: { collapsed?: boolean; className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan shadow-[0_0_24px_-4px_rgb(57_139_255_/_0.7)]">
        <ShieldHalf className="size-5 text-white" aria-hidden="true" />
        <span className="absolute inset-0 rounded-xl ring-1 ring-white/25 ring-inset" aria-hidden="true" />
      </span>
      {!collapsed && (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[0.28em] text-foreground">SENTINEL</span>
          <span className="mt-1 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Fraud Intelligence
          </span>
        </span>
      )}
    </div>
  )
}
