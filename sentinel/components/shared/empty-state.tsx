import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface EmptyAction {
  href: string
  label: string
  primary?: boolean
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actions = [],
  className,
  compact = false,
}: {
  icon: LucideIcon
  title: string
  description: string
  actions?: EmptyAction[]
  className?: string
  compact?: boolean
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-3 px-4 py-8' : 'gap-4 px-6 py-14', className)}>
      <div className="relative">
        <div className="absolute inset-0 rounded-2xl bg-primary/25 blur-xl" aria-hidden="true" />
        <div className="relative flex size-14 items-center justify-center rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/15 to-cyan/5">
          <Icon className="size-6 text-cyan" aria-hidden="true" />
        </div>
      </div>
      <div className="max-w-sm">
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">{description}</p>
      </div>
      {actions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={cn(
                'inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-all',
                action.primary
                  ? 'bg-gradient-to-r from-primary to-[#2f7cf0] text-white shadow-[0_8px_24px_-8px_rgb(57_139_255_/_0.7)] hover:brightness-110'
                  : 'border border-border bg-secondary/70 text-foreground hover:border-primary/40',
              )}
            >
              {action.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
