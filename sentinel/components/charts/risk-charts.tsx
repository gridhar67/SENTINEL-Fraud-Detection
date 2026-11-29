'use client'

import { Bar, Doughnut, Line } from 'react-chartjs-2'
import type { ChartOptions, ScriptableContext } from 'chart.js'
import { RISK_COLORS, formatInteger, formatPercent } from '@/lib/risk'
import { HISTOGRAM_BINS, type RiskStats, type TrendSeries } from '@/lib/stats'
import { gridStyle, tooltipStyle } from './chart-setup'

export function RiskDoughnut({ stats, centerLabel = 'Avg. probability' }: { stats: RiskStats; centerLabel?: string }) {
  const data = {
    labels: ['Low risk', 'Medium risk', 'High risk'],
    datasets: [
      {
        data: [stats.low, stats.medium, stats.high],
        backgroundColor: [RISK_COLORS.low, RISK_COLORS.medium, RISK_COLORS.high],
        hoverBackgroundColor: [RISK_COLORS.low, RISK_COLORS.medium, RISK_COLORS.high],
        borderColor: '#101b2d',
        borderWidth: 3,
        hoverOffset: 8,
        spacing: 2,
        borderRadius: 4,
      },
    ],
  }

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '74%',
    animation: { animateRotate: true, animateScale: true, duration: 1200, easing: 'easeOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        callbacks: {
          label: (context) => {
            const value = context.parsed
            const share = stats.total ? value / stats.total : 0
            return ` ${formatInteger(value)} transactions (${formatPercent(share)})`
          },
        },
      },
    },
  }

  return (
    <div className="relative h-full w-full">
      <Doughnut data={data} options={options} aria-label="Risk classification doughnut chart" role="img" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{formatPercent(stats.average)}</span>
        <span className="mt-1 text-[11px] tracking-wide text-muted-foreground uppercase">{centerLabel}</span>
      </div>
    </div>
  )
}

export function RiskLegend({ stats }: { stats: RiskStats }) {
  const rows = [
    { key: 'low', label: 'Low', range: '< 30%', count: stats.low, color: RISK_COLORS.low },
    { key: 'medium', label: 'Medium', range: '30–70%', count: stats.medium, color: RISK_COLORS.medium },
    { key: 'high', label: 'High', range: '≥ 70%', count: stats.high, color: RISK_COLORS.high },
  ]
  return (
    <ul className="flex flex-col gap-3">
      {rows.map((row) => {
        const share = stats.total ? row.count / stats.total : 0
        return (
          <li key={row.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: row.color }} aria-hidden="true" />
                <span className="font-medium">{row.label}</span>
                <span className="text-xs text-muted-foreground">{row.range}</span>
              </span>
              <span className="tabular-nums">
                {formatInteger(row.count)} <span className="text-xs text-muted-foreground">· {formatPercent(share)}</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full transition-[width] duration-1000" style={{ width: `${share * 100}%`, backgroundColor: row.color }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function ProbabilityTrendLine({ series }: { series: TrendSeries }) {
  const data = {
    labels: series.labels,
    datasets: [
      {
        label: 'Fraud probability',
        data: series.values,
        borderColor: '#398bff',
        borderWidth: 2,
        tension: 0.35,
        fill: true,
        pointRadius: series.values.length > 40 ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: series.values.map((value) =>
          value >= 0.7 ? RISK_COLORS.high : value >= 0.3 ? RISK_COLORS.medium : RISK_COLORS.low,
        ),
        pointBorderColor: '#101b2d',
        backgroundColor: (context: ScriptableContext<'line'>) => {
          const { chart } = context
          const { ctx, chartArea } = chart
          if (!chartArea) return 'rgba(57, 139, 255, 0.12)'
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, 'rgba(57, 139, 255, 0.35)')
          gradient.addColorStop(0.6, 'rgba(57, 217, 242, 0.06)')
          gradient.addColorStop(1, 'rgba(57, 217, 242, 0)')
          return gradient
        },
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 1100, easing: 'easeOutQuart' },
    scales: {
      x: { grid: { display: false }, ticks: { maxTicksLimit: 7, maxRotation: 0, autoSkip: true }, border: { display: false } },
      y: {
        min: 0,
        max: 1,
        grid: gridStyle,
        border: { display: false },
        ticks: { stepSize: 0.25, padding: 8, callback: (value) => `${Math.round(Number(value) * 100)}%` },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: (context) => ` Probability: ${formatPercent(context.parsed.y ?? 0, 2)}` },
      },
    },
  }

  return <Line data={data} options={options} aria-label="Fraud probability trend line chart" role="img" />
}

export function RiskDistributionBar({ stats }: { stats: RiskStats }) {
  const data = {
    labels: ['Low risk', 'Medium risk', 'High risk'],
    datasets: [
      {
        label: 'Transactions',
        data: [stats.low, stats.medium, stats.high],
        backgroundColor: [`${RISK_COLORS.low}cc`, `${RISK_COLORS.medium}cc`, `${RISK_COLORS.high}cc`],
        hoverBackgroundColor: [RISK_COLORS.low, RISK_COLORS.medium, RISK_COLORS.high],
        borderRadius: 8,
        borderSkipped: false as const,
        maxBarThickness: 64,
      },
    ],
  }

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 1100, easing: 'easeOutQuart' },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { beginAtZero: true, grid: gridStyle, border: { display: false }, ticks: { padding: 8, precision: 0 } },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? 0
            return ` ${formatInteger(value)} (${formatPercent(stats.total ? value / stats.total : 0)})`
          },
        },
      },
    },
  }

  return <Bar data={data} options={options} aria-label="Risk distribution bar chart" role="img" />
}

export function ProbabilityHistogram({ stats }: { stats: RiskStats }) {
  const width = 1 / HISTOGRAM_BINS
  const labels = stats.histogram.map((_, i) => `${Math.round(i * width * 100)}–${Math.round((i + 1) * width * 100)}%`)
  const colors = stats.histogram.map((_, i) => {
    const mid = (i + 0.5) * width
    return mid >= 0.7 ? RISK_COLORS.high : mid >= 0.3 ? RISK_COLORS.medium : RISK_COLORS.low
  })

  const data = {
    labels,
    datasets: [
      {
        label: 'Transactions',
        data: stats.histogram,
        backgroundColor: colors.map((color) => `${color}b3`),
        hoverBackgroundColor: colors,
        borderRadius: 4,
        categoryPercentage: 0.9,
        barPercentage: 0.95,
      },
    ],
  }

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 1000, easing: 'easeOutQuart' },
    scales: {
      x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 6 } },
      y: { beginAtZero: true, grid: gridStyle, border: { display: false }, ticks: { padding: 8, precision: 0 } },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        ...tooltipStyle,
        callbacks: { label: (context) => ` ${formatInteger(context.parsed.y ?? 0)} transactions` },
      },
    },
  }

  return <Bar data={data} options={options} aria-label="Fraud probability histogram" role="img" />
}
