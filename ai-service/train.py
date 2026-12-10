"""Train and evaluate SmartSpend AI Scikit-learn models."""

from __future__ import annotations

import json
import os
import joblib
import numpy as np
from sklearn.ensemble import IsolationForest, RandomForestRegressor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    mean_absolute_error,
    mean_squared_error,
    precision_recall_fscore_support,
    r2_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline

from preprocessing import build_monthly_series, generate_synthetic_dataset

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_PATH = os.path.join(BASE_DIR, "datasets", "synthetic_expenses.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")


def train_all_models() -> dict:
    """Generate dataset if absent, train ML models, evaluate them, and save artifacts."""
    os.makedirs(MODELS_DIR, exist_ok=True)
    df = generate_synthetic_dataset(output_path=DATASET_PATH, num_months=36, seed=42)

    # 1. Expense Categorizer (TF-IDF + Logistic Regression)
    X_text = df["Description"].astype(str)
    y_cat = df["Category"].astype(str)
    X_train, X_test, y_train, y_test = train_test_split(
        X_text, y_cat, test_size=0.2, random_state=42, stratify=y_cat
    )

    categorizer = Pipeline(
        [
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), lowercase=True)),
            ("clf", LogisticRegression(max_iter=1000, random_state=42)),
        ]
    )
    categorizer.fit(X_train, y_train)
    cat_preds = categorizer.predict(X_test)
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_test, cat_preds, average="weighted", zero_division=0
    )
    cat_accuracy = float(accuracy_score(y_test, cat_preds))
    joblib.dump(categorizer, os.path.join(MODELS_DIR, "categorizer.joblib"))

    # 2. Monthly Expense Predictor (Linear Regression + Random Forest comparison)
    monthly = build_monthly_series(df)
    feature_cols = ["month_num", "trend_idx", "lag_1", "lag_2", "rolling_3", "income"]
    X_m = monthly[feature_cols]
    y_m = monthly["total_expenses"]

    split_idx = max(int(len(monthly) * 0.75), 6)
    Xm_train, Xm_test = X_m.iloc[:split_idx], X_m.iloc[split_idx:]
    ym_train, ym_test = y_m.iloc[:split_idx], y_m.iloc[split_idx:]

    lr = LinearRegression()
    lr.fit(Xm_train, ym_train)
    lr_preds = lr.predict(Xm_test)

    rf = RandomForestRegressor(n_estimators=120, random_state=42)
    rf.fit(Xm_train, ym_train)
    rf_preds = rf.predict(Xm_test)

    lr_mae = float(mean_absolute_error(ym_test, lr_preds))
    rf_mae = float(mean_absolute_error(ym_test, rf_preds))
    best_model = lr if lr_mae <= rf_mae else rf
    best_preds = lr_preds if lr_mae <= rf_mae else rf_preds
    best_name = "LinearRegression" if lr_mae <= rf_mae else "RandomForestRegressor"

    mse = float(mean_squared_error(ym_test, best_preds))
    rmse = float(np.sqrt(mse))
    r2 = float(r2_score(ym_test, best_preds))

    joblib.dump(best_model, os.path.join(MODELS_DIR, "expense_predictor.joblib"))

    # 3. Anomaly Detector (Isolation Forest on transaction amount)
    iso = IsolationForest(contamination=0.05, random_state=42)
    iso.fit(df[["Amount"]])
    joblib.dump(iso, os.path.join(MODELS_DIR, "anomaly_detector.joblib"))

    metrics = {
        "categorizer": {
            "model": "TF-IDF + LogisticRegression",
            "accuracy": round(cat_accuracy, 4),
            "precision": round(float(precision), 4),
            "recall": round(float(recall), 4),
            "f1": round(float(f1), 4),
            "sample_count": int(len(df)),
        },
        "predictor": {
            "model": best_name,
            "mae": round(min(lr_mae, rf_mae), 2),
            "mse": round(mse, 2),
            "rmse": round(rmse, 2),
            "r2": round(r2, 4),
            "months_count": int(len(monthly)),
        },
        "anomaly_detector": {
            "model": "IsolationForest",
            "contamination": 0.05,
        },
    }

    with open(os.path.join(MODELS_DIR, "metrics.json"), "w", encoding="utf-8") as fh:
        json.dump(metrics, fh, indent=2)

    return metrics


if __name__ == "__main__":
    results = train_all_models()
    print("SmartSpend AI models trained successfully:")
    print(json.dumps(results, indent=2))
