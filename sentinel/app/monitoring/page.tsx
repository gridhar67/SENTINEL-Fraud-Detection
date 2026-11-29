import type { Metadata } from 'next'
import { Suspense } from 'react'
import { MonitoringView } from '@/components/monitoring/monitoring-view'

export const metadata: Metadata = { title: 'Transaction Monitoring' }

export default function MonitoringPage() {
  return (
    <Suspense fallback={null}>
      <MonitoringView />
    </Suspense>
  )
}
