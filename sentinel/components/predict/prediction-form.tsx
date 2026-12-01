'use client'

import { useState, type FormEvent } from 'react'
import {
  BrainCircuit,
  CreditCard,
  Eraser,
  Sparkles,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import type { SentinelFeatures } from '@/lib/api'
import type { PredictionInput } from '@/lib/types'

// Demo values for the remaining model features.
// These are NOT real customer records.
const DEFAULT_FEATURES: SentinelFeatures = {
  transaction_amount: 5000,
  merchant_category: 'grocery',
  merchant_country: 'India',
  transaction_hour: 14,
  transaction_day_of_week: 2,
  card_present: 1,
  customer_age: 25,
  customer_gender: 'Unknown',
  customer_state: 'Unknown',
  account_age_days: 365,
  credit_limit: 50000,
  credit_score: 750,
  num_cards_held: 1,
  transactions_last_1h: 1,
  transactions_last_24h: 5,
  transactions_last_7d: 15,
  amount_last_1h: 5000,
  amount_last_24h: 12000,
  days_since_last_transaction: 1,
  distance_from_home_km: 5,
  distance_from_last_tx_km: 2,
  international_transaction: 0,
  high_risk_country: 0,
  amount_vs_avg_ratio: 1.2,
  used_chip: 1,
  used_pin: 1,
  transaction_channel: 'POS',
  device_type: 'mobile',
  browser: 'Chrome',
  is_weekend: 0,
  avg_transaction_amount_30d: 4000,
  std_transaction_amount_30d: 1000,
  num_declined_last_30d: 0,
  num_chargebacks_ever: 0,
  email_domain: 'gmail.com',
}

export function PredictionForm({
  onSubmit,
  loading,
}: {
  onSubmit: (input: PredictionInput) => void
  loading: boolean
}) {
  const [transactionId, setTransactionId] = useState('TXN1001')
  const [features, setFeatures] =
    useState<SentinelFeatures>({ ...DEFAULT_FEATURES })

  const updateFeature = (
    key: keyof SentinelFeatures,
    value: string
  ) => {
    setFeatures((previous) => ({
      ...previous,
      [key]:
        typeof previous[key] === 'number'
          ? Number(value)
          : value,
    }))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!transactionId.trim()) {
      toast.error('Please enter a Transaction ID')
      return
    }

    if (
      !Number.isFinite(features.transaction_amount) ||
      features.transaction_amount <= 0
    ) {
      toast.error('Enter a valid transaction amount')
      return
    }

    if (Object.keys(features).length !== 35) {
      toast.error('Model requires 35 features')
      return
    }

    const predictionInput = {
      TransactionID: transactionId.trim(),
      features: { ...features },
    } as unknown as PredictionInput

    onSubmit(predictionInput)
  }

  const clear = () => {
    setTransactionId('')
    setFeatures({ ...DEFAULT_FEATURES })
  }

  const fillExample = () => {
    setTransactionId('TXN1001')
    setFeatures({ ...DEFAULT_FEATURES })
    toast.success('Demo transaction loaded')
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
          <h2 className="text-base font-semibold">
            SENTINEL Smart Prediction
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Enter five simple transaction details.
          </p>
        </div>

        <button
          type="button"
          onClick={fillExample}
          disabled={loading}
          className="flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium hover:border-primary/40"
        >
          <Sparkles className="size-3.5" />
          Example
        </button>
      </div>

      <fieldset disabled={loading} className="grid gap-5 p-6">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Transaction ID
          </label>
          <div className="relative">
            <CreditCard className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="TXN1001"
              className="field-input h-12 w-full pl-10 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Transaction Amount (₹)
          </label>
          <input
            type="number"
            min="1"
            step="any"
            required
            value={features.transaction_amount}
            onChange={(e) =>
              updateFeature('transaction_amount', e.target.value)
            }
            className="field-input h-12 w-full px-3"
            placeholder="Enter amount"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Merchant Category
          </label>
          <input
            type="text"
            required
            value={String(features.merchant_category)}
            onChange={(e) =>
              updateFeature('merchant_category', e.target.value)
            }
            className="field-input h-12 w-full px-3"
            placeholder="Example: grocery"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Transaction Channel
          </label>
          <input
            type="text"
            required
            value={String(features.transaction_channel)}
            onChange={(e) =>
              updateFeature('transaction_channel', e.target.value)
            }
            className="field-input h-12 w-full px-3"
            placeholder="Example: POS"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Card Present?
          </label>
          <select
            value={String(features.card_present)}
            onChange={(e) =>
              updateFeature('card_present', e.target.value)
            }
            className="field-input h-12 w-full px-3"
          >
            <option value="1">Yes</option>
            <option value="0">No</option>
          </select>
        </div>

        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-sm font-semibold">
            Demo Mode
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Only the five fields above are entered by the user.
            The remaining 30 model features use sample demo values.
            This is not a real customer-data prediction.
          </p>
          <p className="mt-2 text-xs font-medium">
            35 model features will be sent to the existing ML model.
          </p>
        </div>
      </fieldset>

      <div className="mt-auto flex flex-col gap-3 border-t border-border/70 p-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-muted-foreground">
          FastAPI · 35-feature ML model
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={clear}
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium"
          >
            <Eraser className="size-4" />
            Reset
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-[#2f7cf0] px-5 text-sm font-semibold text-white disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <BrainCircuit className="size-4" />
            )}
            {loading ? 'Analyzing...' : 'Analyze Transaction'}
          </button>
        </div>
      </div>
    </form>
  )
}