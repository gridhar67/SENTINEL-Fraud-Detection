"use client";

import { useState } from "react";

import {
  predictTransaction,
  type SentinelResponse,
  type SentinelFeatures,
} from "../../lib/sentinel-api";const sampleFeatures: SentinelFeatures = {
  transaction_amount: 25000,
  merchant_category: "online",
  merchant_country: "US",
  transaction_hour: 2,
  transaction_day_of_week: 1,
  card_present: 0,
  customer_age: 25,
  customer_gender: "M",
  customer_state: "CA",
  account_age_days: 30,
  credit_limit: 50000,
  credit_score: 650,
  num_cards_held: 2,
  transactions_last_1h: 5,
  transactions_last_24h: 15,
  transactions_last_7d: 40,
  amount_last_1h: 20000,
  amount_last_24h: 45000,
  days_since_last_transaction: 0,
  distance_from_home_km: 800,
  distance_from_last_tx_km: 500,
  international_transaction: 1,
  high_risk_country: 1,
  amount_vs_avg_ratio: 5.5,
  used_chip: 0,
  used_pin: 0,
  transaction_channel: "online",
  device_type: "mobile",
  browser: "Chrome",
  is_weekend: 0,
  avg_transaction_amount_30d: 3000,
  std_transaction_amount_30d: 1500,
  num_declined_last_30d: 3,
  num_chargebacks_ever: 1,
  email_domain: "gmail.com",
};

export default function ApiTestPage() {
  const [result, setResult] = useState<SentinelResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function testConnection() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await predictTransaction(
        "TXN-FRONTEND-001",
        sampleFeatures
      );
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold">
          SENTINEL API Connection Test
        </h1>

        <p className="text-slate-400">
          Test your frontend connection to the Random Forest ML backend.
        </p>

        <button
          onClick={testConnection}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
        >
          {loading ? "Analyzing Transaction..." : "Run AI Fraud Analysis"}
        </button>

        {error && (
          <div className="rounded-lg border border-red-500 p-4 text-red-300">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="text-xl font-bold text-green-400">
              Prediction Successful
            </h2>

            <p>Transaction ID: {result.TransactionID}</p>
            <p>Fraud Probability: {result.Fraud_Percentage}%</p>
            <p>Prediction: {result.Prediction}</p>
            <p>Risk Level: {result.Risk_Level}</p>
            <p>Result: {result.Result}</p>
            <p className="text-sm text-slate-400">{result.Message}</p>

            <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}