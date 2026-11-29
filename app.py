import pickle
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
app = FastAPI(
    title="SENTINEL - Fraud Risk Analysis API",
    description="Classifies existing fraud probability scores into risk levels",
    version="1.0"
)
# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Load existing threshold configuration
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "fraud_model.pkl"

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

with open(MODEL_PATH, "rb") as file:
    model_data = pickle.load(file)

if not isinstance(model_data, dict):
    raise ValueError("Invalid pickle file format")

if model_data.get("model_type") != "probability_threshold_classifier":
    raise ValueError("Unsupported model format")

thresholds = model_data["thresholds"]

low_threshold = float(thresholds["low"])
high_threshold = float(thresholds["high"])

if not 0 <= low_threshold <= high_threshold <= 1:
    raise ValueError("Invalid risk thresholds in model file")
# API input
class TransactionData(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    TransactionID: str = Field(min_length=1)
    isFraud: float = Field(ge=0, le=1)
# Home route
@app.get("/")
def home():
    return {
        "message": "SENTINEL Fraud Risk API is running!",
        "status": "success"
    }
# Prediction / risk classification route
@app.post("/predict")
def predict(data: TransactionData):
    probability = data.isFraud
    if probability >= high_threshold:
        risk_level = "High Risk"
    elif probability >= low_threshold:
        risk_level = "Medium Risk"
    else:
        risk_level = "Low Risk"
    return {
        "TransactionID": data.TransactionID,
        "Fraud_Probability": round(probability, 6),
        "Fraud_Percentage": round(probability * 100, 2),
        "Risk_Level": risk_level,
        "Result": risk_level,
        "Message": "Existing fraud probability classified successfully",
        "Input_Type": "Existing CSV prediction probability"
    }