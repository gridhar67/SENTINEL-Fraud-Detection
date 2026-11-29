'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useSentinelData } from '@/components/providers/data-provider'
import { PageHeader } from '@/components/shared/page-header'
import { ApiError, predictTransaction } from '@/lib/api'
import { formatPercent, RISK_META } from '@/lib/risk'
import type { PredictionInput, TxRecord } from '@/lib/types'
import { PredictionForm } from './prediction-form'
import { PredictionResult, type ResultState } from './prediction-result'

export function PredictView() {
  const { addPrediction, predictions } = useSentinelData()
  const [state, setState] = useState<ResultState>({ status: 'idle' })

  const analyze = async (input: PredictionInput) => {
    setState({ status: 'loading', input })
    try {
      const { data, latencyMs } = await predictTransaction(input)
      const record: TxRecord = addPrediction(input, data, latencyMs)
      setState({ status: 'success', record })
      const meta = RISK_META[record.risk]
      const notify = record.risk === 'high' ? toast.error : record.risk === 'medium' ? toast.warning : toast.success
      notify(`${data.Result} · ${formatPercent(data.Fraud_Probability, 2)}`, {
        description: `${meta.label} — ${meta.actionTitle}`,
      })
    } catch (error) {
      const message = error instanceof ApiError || error instanceof Error ? error.message : 'Unexpected error'
      const kind = error instanceof ApiError ? error.kind : 'network'
      setState({ status: 'error', message, kind, input })
      toast.error('Prediction failed', { description: message })
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="AI engine"
        title="AI Transaction Prediction"
        description="Submit transaction features to your FastAPI fraud model. Results are the actual model response — nothing is simulated."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <PredictionForm onSubmit={analyze} loading={state.status === 'loading'} />
        <PredictionResult
          state={state}
          history={predictions}
          onRetry={state.status === 'error' ? () => analyze(state.input) : undefined}
        />
      </div>
    </>
  )
}
