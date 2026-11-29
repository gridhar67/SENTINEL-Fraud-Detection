'use client'

import { useState, type FormEvent } from 'react'
import {
  BrainCircuit,
  CreditCard,
  Percent,
  Eraser,
  Sparkles,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { PREDICT_ENDPOINT } from '@/lib/api'
import type { PredictionInput } from '@/lib/types'

const EMPTY: PredictionInput = {
  TransactionID: '',
  isFraud: 0,
}

export function PredictionForm({
  onSubmit,
  loading,
}: {
  onSubmit: (input: PredictionInput) => void
  loading: boolean
}) {
  const [transactionId, setTransactionId] = useState('')
  const [probability, setProbability] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    const id = transactionId.trim()
    const value = Number(probability)

    if (!id) {
      toast.error('Please enter a Transaction ID')
      return
    }

    if (!probability.trim() || !Number.isFinite(value) || value < 0 || value > 1) {
      toast.error('Enter a probability between 0 and 1')
      return
    }

    onSubmit({
      TransactionID: id,
      isFraud: value,
    })
  }

  const clear = () => {
    setTransactionId('')
    setProbability('')
  }

  const fillExample = () => {
    setTransactionId('3663549')
    setProbability('0.75')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card glow-ring flex flex-col animate-in fade-in slide-in-from-bottom-3 duration-500"
    >
      <div className="flex items-start gap-4 border-b border-border/70 p-6">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-gradient-to-br from-primary/25 to-cyan/10">
          <BrainCircuit className="size-5 text-cyan" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">Transaction Risk Analysis</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Enter a transaction ID and its existing fraud probability.
          </p>
        </div>

        <button
          type="button"
          onClick={fillExample}
          disabled={loading}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
        >
          <Sparkles className="size-3.5" />
          Example
        </button>
      </div>

      <fieldset disabled={loading} className="grid gap-5 p-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="transaction-id" className="text-sm font-medium">
            Transaction ID
          </label>

          <div className="relative">
            <CreditCard className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="transaction-id"
              type="text"
              value={transactionId}
              onChange={(event) => setTransactionId(event.target.value)}
              placeholder="Example: 3663549"
              className="field-input h-12 w-full pl-10 font-mono text-base"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Unique transaction identification number.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fraud-probability" className="text-sm font-medium">
            Existing Fraud Probability
          </label>

          <div className="relative">
            <Percent className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="fraud-probability"
              type="number"
              inputMode="decimal"
              min="0"
              max="1"
              step="any"
              value={probability}
              onChange={(event) => setProbability(event.target.value)}
              placeholder="Example: 0.75"
              className="field-input h-12 w-full pl-10 font-mono text-base"
            />
          </div>

          <p className="text-xs text-muted-foreground">
            Enter a decimal value between 0 and 1. For example, 0.75 means 75%.
          </p>
        </div>
      </fieldset>

      <div className="mt-auto flex flex-col gap-3 border-t border-border/70 p-6 sm:flex-row sm:items-center">
        <p
          className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted-foreground"
          title={PREDICT_ENDPOINT || undefined}
        >
          POST {PREDICT_ENDPOINT || '${NEXT_PUBLIC_API_URL}/predict'}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={clear}
            disabled={loading}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium hover:border-primary/40 disabled:opacity-50 sm:flex-none"
          >
            <Eraser className="size-4" />
            Clear
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-[#2f7cf0] px-5 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(57_139_255_/_0.8)] hover:brightness-110 disabled:opacity-70 sm:flex-none"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <BrainCircuit className="size-4" />
            )}
            {loading ? 'Analyzing…' : 'Analyze Transaction'}
          </button>
        </div>
      </div>
    </form>
  )
}