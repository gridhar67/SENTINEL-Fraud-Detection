import pickle
import pandas as pd

# Load trained SENTINEL model
with open("models/sentinel_model.pkl", "rb") as file:
    model = pickle.load(file)

# Create one sample transaction
transaction = pd.DataFrame([{
    "transaction_amount": 2500.0,
    "merchant_category": "grocery",
    "merchant_country": "India",
    "transaction_hour": 14,
    "transaction_day_of_week": 2,
    "card_present": 1,
    "customer_age": 25,
    "customer_gender": "Male",
    "customer_state": "Tamil Nadu",
    "account_age_days": 800,
    "credit_limit": 50000.0,
    "credit_score": 750,
    "num_cards_held": 2,
    "transactions_last_1h": 1,
    "transactions_last_24h": 3,
    "transactions_last_7d": 10,
    "amount_last_1h": 2500.0,
    "amount_last_24h": 7000.0,
    "days_since_last_transaction": 1,
    "distance_from_home_km": 5.0,
    "distance_from_last_tx_km": 2.0,
    "international_transaction": 0,
    "high_risk_country": 0,
    "amount_vs_avg_ratio": 1.2,
    "used_chip": 1,
    "used_pin": 1,
    "transaction_channel": "POS",
    "device_type": "Mobile",
    "browser": "Chrome",
    "is_weekend": 0,
    "avg_transaction_amount_30d": 2000.0,
    "std_transaction_amount_30d": 500.0,
    "num_declined_last_30d": 0,
    "num_chargebacks_ever": 0,
    "email_domain": "gmail"
}])
# Predict fraud probability
probability = model.predict_proba(transaction)[0][1]
prediction = model.predict(transaction)[0]
print("\n===== SENTINEL FRAUD DETECTION =====")
print("Fraud Probability:", round(probability * 100, 2), "%")
print("Prediction:", "FRAUD" if prediction == 1 else "LEGITIMATE")
print("===================================")