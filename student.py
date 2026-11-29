import pandas as pd
import math
def validate_transaction(data):

    required_columns = [
        "TransactionID",
        "isFraud"
    ]

    # Check missing fields
    for column in required_columns:
        if column not in data:
            raise ValueError(f"Missing field: {column}")

    # Convert input into DataFrame
    try:
        df = pd.DataFrame([data])[required_columns].copy()

        df["TransactionID"] = df["TransactionID"].astype(str)

        df["isFraud"] = pd.to_numeric(
            df["isFraud"],
            errors="raise"
        )

    except (ValueError, TypeError):
        raise ValueError("Invalid transaction information")

    # Check empty values
    if df.isnull().any().any():
        raise ValueError("Transaction information cannot be empty")

    # Check finite probability
    probability = float(df["isFraud"].iloc[0])

    if not math.isfinite(probability):
        raise ValueError("Probability must be a finite number")

    # Check probability range
    if probability < 0 or probability > 1:
        raise ValueError("Probability must be between 0 and 1")

    return df