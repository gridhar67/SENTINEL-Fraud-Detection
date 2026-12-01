export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://sentinel-fraud-detection-m8cw-abwpdw4b0.vercel.app"
).replace(/\/+$/, "");
export const PREDICT_ENDPOINT='${API_URL}/predict';
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number = 500
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// Backend health types
export type BackendStatus = "online" | "offline";

export interface BackendHealth {
  status: BackendStatus;
}

// SENTINEL input features (35 columns)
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

// SENTINEL prediction response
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

// Check backend health
export async function checkBackendHealth(): Promise<BackendHealth> {
  try {
    const response = await fetch(`${API_URL}/health`, {
      cache: "no-store",
    });

    if (!response.ok) {
      return { status: "offline" };
    }

    const data = await response.json();

    return {
      status: "online",
    };
  } catch {
    return { status: "offline" };
  }
}

// Predict transaction fraud risk
export async function predictTransaction(
  transactionId: string,
  features: SentinelFeatures
): Promise<SentinelResponse> {
  const response = await fetch(PREDICT_ENDPOINT, {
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
  const errorText = await response.text();
  throw new ApiError(
    `SENTINEL API Error: ${errorText}`,
    response.status
  );
}
  return response.json();
}