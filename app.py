import pickle
from pathlib import Path
from typing import Any
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
# --------------------------------------------------
# SENTINEL API
# --------------------------------------------------
app = FastAPI(
    title="SENTINEL - AI Fraud Detection API",
    description="AI-powered transaction fraud prediction",
    version="2.0"
)
@app.get("/health")
def health_check():
    return {"status": "online"}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

BASE_DIR = Path(__file__).resolve().parent

# Load newly trained ML model
MODEL_PATH = BASE_DIR / "models" / "sentinel_model.pkl"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

with open(MODEL_PATH, "rb") as file:
    sentinel_model = pickle.load(file)

FEATURES = list(sentinel_model.feature_names_in_)

print("SENTINEL ML MODEL LOADED")
print("Expected features:", len(FEATURES))


# --------------------------------------------------
# REQUEST SCHEMAS
# --------------------------------------------------

class TransactionRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    transaction_id: str = Field(min_length=1)
    features: dict[str, Any]


class ExistingScoreRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    TransactionID: str = Field(min_length=1)
    isFraud: float = Field(ge=0, le=1)


# --------------------------------------------------
# HOME ROUTE
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "SENTINEL AI Fraud Detection API is running!",
        "status": "success",
        "model": "Random Forest",
        "features": len(FEATURES)
    }


# --------------------------------------------------
# NEW AI FRAUD PREDICTION
# --------------------------------------------------

@app.post("/predict")
def predict(data: TransactionRequest):

    try:
        supplied_features = data.features

        missing = [
            feature for feature in FEATURES
            if feature not in supplied_features
        ]

        if missing:
            raise HTTPException(
                status_code=422,
                detail={
                    "message": "Missing transaction features",
                    "missing_features": missing
                }
            )

        # Arrange features in the exact training order
        input_data = pd.DataFrame(
            [{feature: supplied_features[feature]
              for feature in FEATURES}],
            columns=FEATURES
        )

        # Calculate fraud probability
        probability = float(
            sentinel_model.predict_proba(input_data)[0][1]
        )

        prediction = int(sentinel_model.predict(input_data)[0])

        # Risk classification
        if probability >= 0.50:
            risk_level = "High Risk"
        elif probability >= 0.20:
            risk_level = "Medium Risk"
        else:
            risk_level = "Low Risk"

        return {
            "TransactionID": data.transaction_id,
            "Fraud_Probability": round(probability, 6),
            "Fraud_Percentage": round(probability * 100, 2),
            "Prediction": prediction,
            "Risk_Level": risk_level,
            "Result": (
                "Fraudulent" if prediction == 1
                else "Legitimate"
            ),
            "Message": "Transaction analyzed using SENTINEL ML model",
            "Input_Type": "New transaction features"
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# --------------------------------------------------
# OLD PROBABILITY CLASSIFICATION ENDPOINT
# --------------------------------------------------

@app.post("/predict-score")
def predict_existing_score(data: ExistingScoreRequest):

    probability = data.isFraud

    if probability >= 0.50:
        risk_level = "High Risk"
    elif probability >= 0.20:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"
    return {
        "TransactionID": data.TransactionID,
        "Fraud_Probability": probability,
        "Fraud_Percentage": round(probability * 100, 2),
        "Risk_Level": risk_level,
        "Result": risk_level,
        "Message": "Existing probability classified successfully",
        "Input_Type": "Existing CSV prediction probability"
    }