import { formatTime } from './risk'
import type { TxRecord } from './types'

export const HISTOGRAM_BINS = 20

export interface RiskStats {
  total: number
  low: number
  medium: number
  high: number
  sum: number
  average: number
  max: number
  min: number
  histogram: number[]
}

export interface TrendSeries {
  labels: string[]
  values: number[]
  description: string
}

export function emptyStats(): RiskStats {
  return {
    total: 0,
    low: 0,
    medium: 0,
    high: 0,
    sum: 0,
    average: 0,
    max: 0,
    min: 0,
    histogram: new Array(HISTOGRAM_BINS).fill(0),
  }
}

export function computeStats(records: readonly TxRecord[]): RiskStats {
  const stats = emptyStats()
  if (records.length === 0) return stats
  let max = 0
  let min = 1
  for (let i = 0; i < records.length; i++) {
    const { probability, risk } = records[i]
    stats.sum += probability
    stats[risk]++
    if (probability > max) max = probability
    if (probability < min) min = probability
    stats.histogram[Math.min(HISTOGRAM_BINS - 1, Math.floor(probability * HISTOGRAM_BINS))]++
  }
  stats.total = records.length
  stats.average = stats.sum / stats.total
  stats.max = max
  stats.min = min
  return stats
}

export function mergeStats(a: RiskStats, b: RiskStats): RiskStats {
  if (a.total === 0) return b
  if (b.total === 0) return a
  const total = a.total + b.total
  const sum = a.sum + b.sum
  return {
    total,
    sum,
    low: a.low + b.low,
    medium: a.medium + b.medium,
    high: a.high + b.high,
    average: sum / total,
    max: Math.max(a.max, b.max),
    min: Math.min(a.min, b.min),
    histogram: a.histogram.map((count, i) => count + b.histogram[i]),
  }
}

/** Buckets uploaded rows in file order (ascending TransactionID) to keep charts fast for large files. */
export function computeUploadTrend(records: readonly TxRecord[], buckets = 60): TrendSeries {
  if (records.length === 0) return { labels: [], values: [], description: '' }
  const count = Math.min(buckets, records.length)
  const size = Math.ceil(records.length / count)
  const labels: string[] = []
  const values: number[] = []
  for (let start = 0; start < records.length; start += size) {
    const end = Math.min(records.length, start + size)
    let sum = 0
    for (let i = start; i < end; i++) sum += records[i].probability
    labels.push(`#${records[start].id}`)
    values.push(sum / (end - start))
  }
  return {
    labels,
    values,
    description:
      size > 1
        ? `Average uploaded probability per block of ${size.toLocaleString('en-US')} transactions, in file order.`
        : 'Uploaded probability per transaction, in file order.',
  }
}

/** Live predictions are stored newest-first; the trend reads oldest to newest. */
export function computeModelTrend(predictions: readonly TxRecord[]): TrendSeries {
  const ordered = [...predictions].reverse()
  return {
    labels: ordered.map((record) => (record.createdAt ? formatTime(record.createdAt) : record.id)),
    values: ordered.map((record) => record.probability),
    description: 'Fraud probability returned by the ML model for each analysed transaction.',
  }
}
