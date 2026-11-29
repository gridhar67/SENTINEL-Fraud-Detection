'use client'

import { useEffect, useState } from 'react'
import { getRiskLevel, RISK_COLORS, RISK_META, RISK_THRESHOLDS } from '@/lib/risk'
import { cn } from '@/lib/utils'

const RADIUS = 80
const CENTER_X = 100
const CENTER_Y = 100

function pointAt(t: number) {
  const angle = Math.PI * (1 - t)
  return {
    x: CENTER_X + RADIUS * Math.cos(angle),
    y: CENTER_Y - RADIUS * Math.sin(angle),
  }
}

function arcPath(from: number, to: number) {
  const start = pointAt(from)
  const end = pointAt(to)
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

const SEGMENTS = [
  { from: 0, to: RISK_THRESHOLDS.medium, color: RISK_COLORS.low },
  { from: RISK_THRESHOLDS.medium, to: RISK_THRESHOLDS.high, color: RISK_COLORS.medium },
  { from: RISK_THRESHOLDS.high, to: 1, color: RISK_COLORS.high },
]

export function RiskGauge({ probability, size = 'lg' }: { probability: number; size?: 'sm' | 'lg' }) {
  const [animated, setAnimated] = useState(0)
  const risk = getRiskLevel(probability)
  const color = RISK_COLORS[risk]

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimated(probability))
    return () => cancelAnimationFrame(frame)
  }, [probability])

  const needleAngle = -90 + animated * 180

  return (
    <div className={cn('relative mx-auto w-full', size === 'lg' ? 'max-w-[320px]' : 'max-w-[220px]')}>
      <svg viewBox="0 0 200 118" className="w-full overflow-visible" role="img" aria-label={`Fraud probability gauge at ${(probability * 100).toFixed(1)}%, ${RISK_META[risk].label}`}>
        <defs>
          <filter id="gauge-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path d={arcPath(0, 1)} fill="none" stroke="rgb(148 178 230 / 0.08)" strokeWidth="14" strokeLinecap="round" />
        {SEGMENTS.map((segment) => (
          <path
            key={segment.from}
            d={arcPath(segment.from + 0.006, segment.to - 0.006)}
            fill="none"
            stroke={segment.color}
            strokeOpacity="0.18"
            strokeWidth="14"
          />
        ))}
        <path
          d={arcPath(0, 1)}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100 100"
          strokeDashoffset={100 - animated * 100}
          filter="url(#gauge-glow)"
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.4s ease' }}
        />

        {[0, 0.3, 0.7, 1].map((tick) => {
          const inner = { x: CENTER_X + 62 * Math.cos(Math.PI * (1 - tick)), y: CENTER_Y - 62 * Math.sin(Math.PI * (1 - tick)) }
          return (
            <text
              key={tick}
              x={inner.x}
              y={inner.y + 3}
              textAnchor="middle"
              className="fill-muted-foreground font-mono"
              fontSize="7"
            >
              {Math.round(tick * 100)}
            </text>
          )
        })}

        <g
          style={{
            transform: `rotate(${needleAngle}deg)`,
            transformOrigin: `${CENTER_X}px ${CENTER_Y}px`,
            transition: 'transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path d={`M ${CENTER_X - 3} ${CENTER_Y} L ${CENTER_X} ${CENTER_Y - 68} L ${CENTER_X + 3} ${CENTER_Y} Z`} fill="#e6edf7" />
        </g>
        <circle cx={CENTER_X} cy={CENTER_Y} r="7" fill="#101b2d" stroke={color} strokeWidth="2.5" />
      </svg>
    </div>
  )
}
