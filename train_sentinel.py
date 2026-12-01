import pandas as pd
import pickle
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_auc_score,
    average_precision_score
)

# 1. Load dataset
print("Loading SENTINEL dataset...")

df = pd.read_csv("credit_card_fraud_detection_2026.csv")

print("Dataset shape:", df.shape)

# 2. Check target column
if "is_fraud" not in df.columns:
    raise ValueError("is_fraud column not found!")

df = df.dropna(subset=["is_fraud"]).copy()
df["is_fraud"] = df["is_fraud"].astype(int)

if df["is_fraud"].nunique() != 2:
    raise ValueError("Dataset must contain both fraud and legitimate transactions.")

print("\nFraud distribution:")
print(df["is_fraud"].value_counts())

# 3. Separate input features and target
drop_columns = [
    "transaction_id",
    "customer_id",
    "card_id",
    "merchant_id",
    "transaction_datetime",
    "fraud_type",
    "fraud_amount_lost",
    "is_fraud"
]

X = df.drop(columns=drop_columns, errors="ignore")
y = df["is_fraud"]

# 4. Identify feature types
categorical_columns = X.select_dtypes(
    include=["object", "category"]
).columns.tolist()

numerical_columns = X.select_dtypes(
    include=["number", "bool"]
).columns.tolist()

print("\nNumerical features:", len(numerical_columns))
print("Categorical features:", len(categorical_columns))

# 5. Prepare preprocessing
numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer([
    ("numeric", numeric_pipeline, numerical_columns),
    ("categorical", categorical_pipeline, categorical_columns)
])

# 6. Create ML pipeline
sentinel_model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=100,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ))
])

# 7. Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

print("\nTraining rows:", len(X_train))
print("Testing rows:", len(X_test))

# 8. Train model
print("\nTraining SENTINEL model...")

sentinel_model.fit(X_train, y_train)

print("Training completed!")

# 9. Evaluate model
predictions = sentinel_model.predict(X_test)
probabilities = sentinel_model.predict_proba(X_test)[:, 1]

print("\nClassification Report:")
print(classification_report(y_test, predictions))

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

print("\nROC-AUC:")
print(roc_auc_score(y_test, probabilities))

print("\nPR-AUC:")
print(average_precision_score(y_test, probabilities))

# 10. Save model
Path("models").mkdir(exist_ok=True)

with open("models/sentinel_model.pkl", "wb") as file:
    pickle.dump(sentinel_model, file)

print("\nSENTINEL model saved successfully!")
print("Location: models/sentinel_model.pkl")