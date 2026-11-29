'use client'

import dynamic from 'next/dynamic'
import './chart-setup'

function ChartSkeleton() {
  return <div className="animate-shimmer h-full w-full rounded-lg" aria-hidden="true" />
}

export const RiskDoughnut = dynamic(() => import('./risk-charts').then((mod) => mod.RiskDoughnut), {
  ssr: false,
  loading: ChartSkeleton,
})
export const ProbabilityTrendLine = dynamic(() => import('./risk-charts').then((mod) => mod.ProbabilityTrendLine), {
  ssr: false,
  loading: ChartSkeleton,
})
export const RiskDistributionBar = dynamic(() => import('./risk-charts').then((mod) => mod.RiskDistributionBar), {
  ssr: false,
  loading: ChartSkeleton,
})
export const ProbabilityHistogram = dynamic(() => import('./risk-charts').then((mod) => mod.ProbabilityHistogram), {
  ssr: false,
  loading: ChartSkeleton,
})

export { RiskLegend } from './risk-charts'
