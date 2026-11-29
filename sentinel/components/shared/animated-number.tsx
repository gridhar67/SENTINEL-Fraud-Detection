'use client'

import { useEffect, useRef, useState } from 'react'
import { formatInteger, formatPercent } from '@/lib/risk'

export type NumberFormat = 'integer' | 'percent'

const formatters: Record<NumberFormat, (value: number) => string> = {
  integer: formatInteger,
  percent: (value) => formatPercent(value, 1),
}

export function AnimatedNumber({
  value,
  format = 'integer',
  duration = 1200,
}: {
  value: number
  format?: NumberFormat
  duration?: number
}) {
  const [display, setDisplay] = useState(value)
  const fromRef = useRef(0)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value)
      fromRef.current = value
      return
    }
    const from = fromRef.current
    const startedAt = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const next = from + (value - from) * eased
      setDisplay(next)
      fromRef.current = next
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <span className="tabular-nums">{formatters[format](display)}</span>
}
