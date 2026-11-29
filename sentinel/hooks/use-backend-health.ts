'use client'

import useSWR from 'swr'
import { checkBackendHealth, type BackendHealth, type BackendStatus } from '@/lib/api'

export function useBackendHealth() {
  const { data, isLoading, isValidating, mutate } = useSWR<BackendHealth>('sentinel:backend-health', checkBackendHealth, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
    dedupingInterval: 5000,
  })

  return {
    health: data,
    status: (data?.status ?? 'checking') as BackendStatus | 'checking',
    isChecking: isLoading || isValidating,
    recheck: () => mutate(),
  }
}
