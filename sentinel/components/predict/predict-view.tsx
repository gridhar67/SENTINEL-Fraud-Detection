'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useSentinelData } from '@/components/providers/data-provider'
import { PageHeader } from '@/components/shared/page-header'
import { predictTransaction } from '@/lib/api'
import { formatPercent, RISK_META } from '@/lib/risk'
import type { PredictionInput, TxRecord } from '@/lib/types'
import type { SentinelFeatures } from '@/lib/api'
import { PredictionForm } from './prediction-form'
import { PredictionResult, type ResultState } from './prediction-result'

export function PredictView() {
  const { addPrediction, predictions } = useSentinelData()
  const [state, setState] = useState<ResultState>({ status: 'idle' })

  const analyze = async (input: PredictionInput) => {
    setState({ status: 'loading', input })

    try {
      const rawInput = input as any

      const transactionId = String(
        rawInput.transaction_id ??
        rawInput.TransactionID ??
        `TXN-${Date.now()}`
      )

      const rawFeatures =
        rawInput.features ??
        rawInput.Features ??
        rawInput

      const {
        TransactionID,
        transaction_id,
        isFraud,
        features,
        Features,
        ...remainingFeatures
      } = rawFeatures

      const modelFeatures = features ?? remainingFeatures

      if (
        !modelFeatures ||
        Object.keys(modelFeatures).length !== 35
      ) {
        throw new Error(
          `Expected 35 model features, but received ${Object.keys(modelFeatures ?? {}).length}.`
        )
      }

      const startTime = Date.now()

      const data = await predictTransaction(
        transactionId,
        modelFeatures as SentinelFeatures
      )

      const latencyMs = Date.now() - startTime

      const record: TxRecord = addPrediction(
        input,
        data,
        latencyMs
      )

      setState({ status: 'success', record })

      const meta = RISK_META[record.risk]

      const notify =
        record.risk === 'high'
          ? toast.error
          : record.risk === 'medium'
            ? toast.warning
            : toast.success

      notify(
        `${data.Result} · ${formatPercent(data.Fraud_Probability, 2)}`,
        {
          description: `${meta.label} — ${meta.actionTitle}`,
        }
      )

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unexpected error'

      // No ApiError.kind property is required.
      const kind = 'network'

      setState({
        status: 'error',
        message,
        kind,
        input,
      })

      toast.error('Prediction failed', {
        description: message,
      })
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
        <PredictionForm
          onSubmit={analyze}
          loading={state.status === 'loading'}
        />

        <PredictionResult
          state={state}
          history={predictions}
          onRetry={
            state.status === 'error'
              ? () => analyze(state.input)
              : undefined
          }
        />
      </div>
    </>
  )
}