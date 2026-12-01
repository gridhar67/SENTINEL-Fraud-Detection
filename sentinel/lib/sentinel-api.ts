const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
// API error types
export type ApiErrorKind =
  | 'config'
  | 'timeout'
  | 'invalid'
  | 'http'
  | 'network';
export interface SentinelFeatures {
  transaction_amount: number;
  merchant_category: string;
  merchant_country: string;
  transaction_hour: number;
  transaction_day_of_week: number;
  card_present: number;
  customer_age: number;
  customer_gender: string;
  customer_state: string;
  account_age_days: number;
  credit_limit: number;
  credit_score: number;
  num_cards_held: number;
  transactions_last_1h: number;
  transactions_last_24h: number;
  transactions_last_7d: number;
  amount_last_1h: number;
  amount_last_24h: number;
  days_since_last_transaction: number;
  distance_from_home_km: number;
  distance_from_last_tx_km: number;
  international_transaction: number;
  high_risk_country: number;
  amount_vs_avg_ratio: number;
  used_chip: number;
  used_pin: number;
  transaction_channel: string;
  device_type: string;
  browser: string;
  is_weekend: number;
  avg_transaction_amount_30d: number;
  std_transaction_amount_30d: number;
  num_declined_last_30d: number;
  num_chargebacks_ever: number;
  email_domain: string;
}

export interface SentinelResponse {
  TransactionID: string;
  Fraud_Probability: number;
  Fraud_Percentage: number;
  Prediction: number;
  Risk_Level: string;
  Result: string;
  Message: string;
  Input_Type: string;
}

export async function predictTransaction(
  transactionId: string,
  features: SentinelFeatures
): Promise<SentinelResponse> {
  const response = await fetch(`${API_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      transaction_id: transactionId,
      features,
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}