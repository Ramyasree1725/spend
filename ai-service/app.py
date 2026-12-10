"""Flask REST microservice for SmartSpend AI ML capabilities."""

from __future__ import annotations

import os
from flask import Flask, jsonify, request
from flask_cors import CORS

from predict import (
    analyze_expenses,
    answer_finance_question,
    ensure_models_loaded,
    predict_category,
    predict_next_month,
)

app = Flask(__name__)
CORS(app)


@app.get("/health")
def health():
    _, _, _, metrics = ensure_models_loaded()
    return jsonify({"status": "ok", "service": "smartspend-ai-ml", "metrics": metrics})


@app.post("/categorize")
def categorize():
    payload = request.get_json(silent=True) or {}
    text = payload.get("description") or payload.get("title") or ""
    result = predict_category(text)
    return jsonify(result)


@app.post("/predict")
def predict():
    payload = request.get_json(silent=True) or {}
    monthly_totals = payload.get("monthlyTotals", [])
    monthly_income = float(payload.get("monthlyIncome", 25000))
    result = predict_next_month(monthly_totals, monthly_income)
    return jsonify(result)


@app.post("/analyze")
def analyze():
    payload = request.get_json(silent=True) or {}
    expenses = payload.get("expenses", [])
    budgets = payload.get("budgets", [])
    monthly_income = float(payload.get("monthlyIncome", 0))
    result = analyze_expenses(expenses, budgets, monthly_income)
    return jsonify(result)


@app.post("/chat")
def chat():
    payload = request.get_json(silent=True) or {}
    question = payload.get("question", "")
    context = payload.get("context", {})
    reply = answer_finance_question(question, context)
    return jsonify({"reply": reply})


if __name__ == "__main__":
    ensure_models_loaded()
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=False)
