'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { getRiskLevel } from '@/lib/risk'
import {
  computeModelTrend,
  computeStats,
  computeUploadTrend,
  mergeStats,
  type RiskStats,
  type TrendSeries,
} from '@/lib/stats'
import type { Dataset, PredictionInput, PredictionResponse, RecordSource, TxRecord } from '@/lib/types'

interface DataContextValue {
  /** Live predictions (newest first) followed by uploaded records. */
  records: TxRecord[]
  predictions: TxRecord[]
  dataset: Dataset | null
  stats: Record<'all' | RecordSource, RiskStats>
  trends: Record<RecordSource, TrendSeries>
  addPrediction: (input: PredictionInput, response: PredictionResponse, latencyMs: number) => TxRecord
  loadDataset: (dataset: Dataset) => void
  clearDataset: () => void
  clearPredictions: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [predictions, setPredictions] = useState<TxRecord[]>([])
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const sequence = useRef(0)

  const addPrediction = useCallback((input: PredictionInput, response: PredictionResponse, latencyMs: number) => {
    sequence.current += 1
    const record: TxRecord = {
      id: `LIVE-${String(sequence.current).padStart(5, '0')}`,
      idNum: sequence.current,
      probability: response.Fraud_Probability,
      risk: getRiskLevel(response.Fraud_Probability),
      source: 'model',
      createdAt: Date.now(),
      input,
      response,
      latencyMs,
    }
    setPredictions((current) => [record, ...current])
    return record
  }, [])

  const loadDataset = useCallback((next: Dataset) => setDataset(next), [])
  const clearDataset = useCallback(() => setDataset(null), [])
  const clearPredictions = useCallback(() => setPredictions([]), [])

  const uploadRecords = dataset?.records
  const records = useMemo(
    () => (uploadRecords ? predictions.concat(uploadRecords) : predictions),
    [predictions, uploadRecords],
  )

  const modelStats = useMemo(() => computeStats(predictions), [predictions])
  const uploadStats = useMemo(() => computeStats(uploadRecords ?? []), [uploadRecords])
  const modelTrend = useMemo(() => computeModelTrend(predictions), [predictions])
  const uploadTrend = useMemo(() => computeUploadTrend(uploadRecords ?? []), [uploadRecords])

  const value = useMemo<DataContextValue>(
    () => ({
      records,
      predictions,
      dataset,
      stats: { all: mergeStats(modelStats, uploadStats), model: modelStats, upload: uploadStats },
      trends: { model: modelTrend, upload: uploadTrend },
      addPrediction,
      loadDataset,
      clearDataset,
      clearPredictions,
    }),
    [records, predictions, dataset, modelStats, uploadStats, modelTrend, uploadTrend, addPrediction, loadDataset, clearDataset, clearPredictions],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useSentinelData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useSentinelData must be used within DataProvider')
  return context
}
