'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Menu, Search } from 'lucide-react'
import { BackendStatusPill } from './backend-status'
import { Notifications } from './notifications'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (event.key === '/' && !typing) {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = query.trim()
    router.push(value ? `/monitoring?q=${encodeURIComponent(value)}` : '/monitoring')
    inputRef.current?.blur()
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex size-10 items-center justify-center rounded-lg border border-border bg-secondary/60 text-muted-foreground transition-colors hover:text-foreground lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <form role="search" onSubmit={onSubmit} className="relative max-w-md flex-1">
          <label htmlFor="global-search" className="sr-only">
            Search transactions by ID
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search transaction ID…"
            autoComplete="off"
            className="h-10 w-full rounded-lg border border-border bg-secondary/60 pr-12 pl-9 text-sm text-foreground transition-colors placeholder:text-muted-foreground/70 hover:border-primary/30 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
            /
          </kbd>
        </form>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <BackendStatusPill />
          <Notifications />
          <div className="flex items-center gap-3 rounded-lg border border-transparent py-1 pl-1 sm:border-border sm:bg-secondary/60 sm:pr-3">
            <span
              className="flex size-8 items-center justify-center rounded-md bg-gradient-to-br from-primary/80 to-cyan/70 text-xs font-semibold text-white"
              aria-hidden="true"
            >
              RA
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-medium">Risk Analyst</span>
              <span className="text-[11px] text-muted-foreground">Fraud Operations</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
