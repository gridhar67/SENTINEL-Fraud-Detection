import type { RiskLevel } from './types'

export const RISK_THRESHOLDS = { medium: 0.3, high: 0.7 } as const

export function getRiskLevel(probability: number): RiskLevel {
  if (probability >= RISK_THRESHOLDS.high) return 'high'
  if (probability >= RISK_THRESHOLDS.medium) return 'medium'
  return 'low'
}

export const RISK_COLORS: Record<RiskLevel, string> = {
  low: '#2ed3a0',
  medium: '#f5b544',
  high: '#ff6b6b',
}

export const RISK_META: Record<
  RiskLevel,
  {
    label: string
    short: string
    status: string
    range: string
    action: string
    actionTitle: string
    text: string
    bg: string
    border: string
    dot: string
  }
> = {
  low: {
    label: 'Low risk',
    short: 'Low',
    status: 'Cleared',
    range: 'Below 30%',
    actionTitle: 'Approve transaction',
    action: 'Approve automatically. Behaviour is consistent with genuine activity and no further action is required.',
    text: 'text-risk-low',
    bg: 'bg-risk-low/10',
    border: 'border-risk-low/30',
    dot: 'bg-risk-low',
  },
  medium: {
    label: 'Medium risk',
    short: 'Medium',
    status: 'Review',
    range: '30% – 70%',
    actionTitle: 'Hold for manual review',
    action:
      'Place on hold and request step-up verification (3-D Secure or OTP) before settlement. Route to an analyst if verification fails.',
    text: 'text-risk-medium',
    bg: 'bg-risk-medium/10',
    border: 'border-risk-medium/30',
    dot: 'bg-risk-medium',
  },
  high: {
    label: 'High risk',
    short: 'High',
    status: 'Flagged',
    range: '70% and above',
    actionTitle: 'Block and escalate',
    action:
      'Decline the transaction, temporarily freeze the card and escalate to the fraud operations team for investigation.',
    text: 'text-risk-high',
    bg: 'bg-risk-high/10',
    border: 'border-risk-high/30',
    dot: 'bg-risk-high',
  },
}

const integerFormatter = new Intl.NumberFormat('en-US')
const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export function formatPercent(probability: number, digits = 1) {
  return `${(probability * 100).toFixed(digits)}%`
}

export function formatInteger(value: number) {
  return integerFormatter.format(Math.round(value))
}

export function formatCompact(value: number) {
  return compactFormatter.format(value)
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatTime(timestamp: number) {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(timestamp)
}

export function formatDateTime(timestamp: number) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(timestamp)
}
