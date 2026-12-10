"""Pytest suite for SmartSpend AI ML preprocessing, training, inference, and Flask API."""

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app
from predict import analyze_expenses, answer_finance_question, predict_category, predict_next_month
from preprocessing import build_monthly_series, generate_synthetic_dataset


def test_synthetic_dataset_and_monthly_series():
    df = generate_synthetic_dataset(num_months=12, seed=7)
    assert not df.empty
    for col in ["Date", "Description", "Amount", "Category", "Payment_Type", "Income", "Total_Expenses"]:
        assert col in df.columns

    monthly = build_monthly_series(df)
    assert len(monthly) >= 10
    assert "lag_1" in monthly.columns


def test_categorize_common_phrases():
    assert predict_category("Bought vegetables at supermarket")["category"] == "Food"
    assert predict_category("City bus ticket to college")["category"] == "Travel"
    assert predict_category("Monthly electricity bill payment")["category"] == "Bills"


def test_predict_next_month_returns_reasonable_estimate():
    series = [
        {"year": 2026, "month": 9, "total": 8000},
        {"year": 2026, "month": 10, "total": 9000},
        {"year": 2026, "month": 11, "total": 8500},
    ]
    res = predict_next_month(series, monthly_income=30000)
    assert res["predictedAmount"] > 0
    assert res["confidenceRange"]["low"] <= res["predictedAmount"] <= res["confidenceRange"]["high"]


def test_analyze_expenses_flags_anomaly_and_top_category():
    expenses = [
        {"_id": "1", "title": "Lunch", "category": "Food", "amount": 250, "date": "2026-12-01"},
        {"_id": "2", "title": "Coffee", "category": "Food", "amount": 150, "date": "2026-12-02"},
        {"_id": "3", "title": "Metro", "category": "Travel", "amount": 200, "date": "2026-12-03"},
        {"_id": "4", "title": "Dinner", "category": "Food", "amount": 300, "date": "2026-12-04"},
        {"_id": "5", "title": "Luxury Watch", "category": "Shopping", "amount": 9500, "date": "2026-12-05"},
    ]
    res = analyze_expenses(expenses, budgets=[{"name": "Shopping", "limit": 3000}], monthly_income=35000)
    assert res["highestCategory"]["category"] == "Shopping"
    assert len(res["anomalies"]) >= 1
    assert len(res["suggestions"]) >= 1


def test_chatbot_grounded_response():
    reply = answer_finance_question(
        "What are my highest expenses?",
        {
            "totalIncome": 40000,
            "totalExpenses": 12000,
            "totalSavings": 8000,
            "categoryBreakdown": [{"category": "Food", "amount": 5000, "share": 41.7}],
        },
    )
    assert "Food" in reply


def test_flask_endpoints():
    client = app.test_client()
    health = client.get("/health")
    assert health.status_code == 200
    assert health.get_json()["status"] == "ok"

    cat = client.post("/categorize", json={"description": "Movie ticket with popcorn"})
    assert cat.status_code == 200
    assert cat.get_json()["category"] == "Entertainment"
