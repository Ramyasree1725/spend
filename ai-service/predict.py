"""Inference and analytics logic for SmartSpend AI."""

from __future__ import annotations

import json
import os
import joblib
import numpy as np
import pandas as pd

from train import MODELS_DIR, train_all_models

KEYWORD_FALLBACKS = {
    "Food": ["vegetable", "fruit", "grocery", "groceries", "lunch", "dinner", "coffee", "tea", "milk", "food", "restaurant", "cafe", "snack", "biryani", "pizza"],
    "Travel": ["bus", "metro", "train", "cab", "uber", "ola", "auto", "petrol", "fuel", "flight", "ticket", "toll", "parking", "travel"],
    "Shopping": ["shirt", "jeans", "shoe", "dress", "gift", "amazon", "flipkart", "mall", "bag", "watch", "earphone", "charger", "shopping"],
    "Education": ["book", "college", "course", "tuition", "exam", "stationery", "pen", "notebook", "study", "workshop", "fee", "school"],
    "Entertainment": ["movie", "cinema", "netflix", "spotify", "ott", "game", "concert", "park", "show", "bowling", "entertainment"],
    "Bills": ["electricity", "internet", "wifi", "broadband", "mobile", "recharge", "gas", "water", "rent", "bill", "maintenance", "dth"],
    "Healthcare": ["medicine", "pharmacy", "doctor", "clinic", "hospital", "checkup", "dental", "scan", "health", "tablet", "vitamin"],
}


def ensure_models_loaded():
    """Load trained artifacts, training automatically on first run if missing."""
    cat_path = os.path.join(MODELS_DIR, "categorizer.joblib")
    pred_path = os.path.join(MODELS_DIR, "expense_predictor.joblib")
    iso_path = os.path.join(MODELS_DIR, "anomaly_detector.joblib")
    metrics_path = os.path.join(MODELS_DIR, "metrics.json")

    if not (os.path.exists(cat_path) and os.path.exists(pred_path) and os.path.exists(iso_path)):
        train_all_models()

    categorizer = joblib.load(cat_path)
    predictor = joblib.load(pred_path)
    anomaly_detector = joblib.load(iso_path)
    with open(metrics_path, "r", encoding="utf-8") as fh:
        metrics = json.load(fh)
    return categorizer, predictor, anomaly_detector, metrics


def predict_category(text: str) -> dict:
    """Predict expense category with confidence and clean keyword fallback."""
    clean_text = (text or "").strip()
    if not clean_text:
        return {"category": "Other", "confidence": 0.0, "method": "default"}

    categorizer, _, _, _ = ensure_models_loaded()
    probs = categorizer.predict_proba([clean_text])[0]
    classes = categorizer.classes_
    best_idx = int(np.argmax(probs))
    predicted = str(classes[best_idx])
    confidence = round(float(probs[best_idx]), 3)

    lowered = clean_text.lower()
    if confidence < 0.35:
        for cat, keywords in KEYWORD_FALLBACKS.items():
            if any(kw in lowered for kw in keywords):
                return {"category": cat, "confidence": 0.78, "method": "keyword-assisted"}

    return {"category": predicted, "confidence": confidence, "method": "tfidf-logreg"}


def predict_next_month(monthly_totals: list[dict], monthly_income: float = 25000.0) -> dict:
    """Estimate next month expenses from historical monthly totals."""
    _, predictor, _, metrics = ensure_models_loaded()

    if not monthly_totals:
        return {
            "predictedAmount": 0,
            "confidenceRange": {"low": 0, "high": 0},
            "trend": "stable",
            "note": "Add a few expenses first so SmartSpend AI can estimate next month's spending.",
            "modelMetrics": metrics.get("predictor", {}),
        }

    ordered = sorted(monthly_totals, key=lambda x: (x.get("year", 2026), x.get("month", 1)))
    values = [float(item.get("total", 0)) for item in ordered]

    if len(values) == 1:
        est = round(values[0], 2)
        return {
            "predictedAmount": est,
            "confidenceRange": {"low": round(est * 0.9, 2), "high": round(est * 1.1, 2)},
            "trend": "baseline",
            "note": "Estimate is based on 1 month of history; accuracy improves as you log more months.",
            "modelMetrics": metrics.get("predictor", {}),
        }

    last_item = ordered[-1]
    next_month = (int(last_item.get("month", 1)) % 12) + 1
    lag_1 = values[-1]
    lag_2 = values[-2]
    rolling_3 = float(np.mean(values[-3:]))

    features = pd.DataFrame(
        [
            {
                "month_num": next_month,
                "trend_idx": len(values),
                "lag_1": lag_1,
                "lag_2": lag_2,
                "rolling_3": rolling_3,
                "income": float(monthly_income or 25000),
            }
        ]
    )

    ml_est = float(predictor.predict(features)[0])
    # Blend with user's actual recent trajectory so small personal budgets stay grounded
    slope = (values[-1] - values[0]) / max(len(values) - 1, 1)
    user_trend_est = max(0.0, values[-1] + slope * 0.6)
    blended = round(0.35 * ml_est + 0.65 * user_trend_est, 2)
    blended = max(0.0, blended)

    std_dev = float(np.std(values)) if len(values) > 1 else blended * 0.08
    margin = max(std_dev * 0.75, blended * 0.06)
    trend = "increasing" if blended > lag_1 * 1.04 else "decreasing" if blended < lag_1 * 0.96 else "stable"

    return {
        "predictedAmount": round(blended, 2),
        "confidenceRange": {
            "low": round(max(0.0, blended - margin), 2),
            "high": round(blended + margin, 2),
        },
        "trend": trend,
        "note": "Estimated from your historical monthly expenses — meant as a helpful planning guide, not a guarantee.",
        "modelMetrics": metrics.get("predictor", {}),
    }


def analyze_expenses(expenses: list[dict], budgets: list[dict] | None = None, monthly_income: float = 0.0) -> dict:
    """Identify top spending categories, anomalies, MoM changes, and humanized tips."""
    if not expenses:
        return {
            "highestCategory": None,
            "totalSpent": 0,
            "previousMonthTotal": 0,
            "monthChangePercent": 0,
            "anomalies": [],
            "suggestions": [
                "Start logging your daily expenses so SmartSpend AI can spot patterns and share personalized saving tips."
            ],
            "categoryBreakdown": [],
        }

    _, _, anomaly_detector, _ = ensure_models_loaded()
    df = pd.DataFrame(expenses)
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce").fillna(0.0)
    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date"])

    if df.empty:
        return {
            "highestCategory": None,
            "totalSpent": 0,
            "previousMonthTotal": 0,
            "monthChangePercent": 0,
            "anomalies": [],
            "suggestions": ["No dated expenses available yet."],
            "categoryBreakdown": [],
        }

    df["ym"] = df["date"].dt.to_period("M")
    latest_period = df["ym"].max()
    prev_period = latest_period - 1

    current_df = df[df["ym"] == latest_period]
    prev_df = df[df["ym"] == prev_period]

    total_spent = round(float(current_df["amount"].sum()), 2)
    prev_total = round(float(prev_df["amount"].sum()), 2)
    mom_pct = round(((total_spent - prev_total) / prev_total) * 100, 1) if prev_total > 0 else 0.0

    cat_sums = (
        current_df.groupby("category")["amount"]
        .sum()
        .sort_values(ascending=False)
    )
    breakdown = [
        {
            "category": str(cat),
            "amount": round(float(amt), 2),
            "share": round((float(amt) / total_spent) * 100, 1) if total_spent > 0 else 0.0,
        }
        for cat, amt in cat_sums.items()
    ]
    highest = breakdown[0] if breakdown else None

    # Anomaly detection: combine user-level Z-score/IQR with IsolationForest
    anomalies = []
    mean_amt = float(df["amount"].mean())
    std_amt = float(df["amount"].std(ddof=0)) or 1.0
    iso_scores = anomaly_detector.predict(current_df[["amount"]])

    for idx, (_, row) in enumerate(current_df.iterrows()):
        amt = float(row["amount"])
        z_score = (amt - mean_amt) / std_amt
        if (z_score > 1.8 and amt > mean_amt * 1.9) or (iso_scores[idx] == -1 and amt > mean_amt * 2.2):
            anomalies.append(
                {
                    "id": str(row.get("_id", row.get("id", ""))),
                    "title": str(row.get("title", row.get("description", "Expense"))),
                    "category": str(row.get("category", "Other")),
                    "amount": round(amt, 2),
                    "date": row["date"].strftime("%Y-%m-%d"),
                    "reason": f"Unusually high compared to your typical ₹{round(mean_amt)} transaction.",
                }
            )

    suggestions: list[str] = []
    if highest:
        suggestions.append(
            f"{highest['category']} is your top spending area this month ({highest['share']}% of total). Reviewing small recurring purchases here could free up extra savings."
        )

    if prev_total > 0:
        if mom_pct > 12:
            suggestions.append(
                f"Your spending is up {mom_pct}% compared to last month. Consider pausing non-essential purchases for a few days to rebalance."
            )
        elif mom_pct < -8:
            suggestions.append(
                f"Great discipline — your spending is down {abs(mom_pct)}% versus last month. Moving that surplus into a savings goal can build momentum."
            )

    if budgets:
        for b in budgets:
            cat_name = b.get("name")
            limit = float(b.get("limit", 0))
            spent_cat = float(cat_sums.get(cat_name, 0))
            if limit > 0 and spent_cat >= limit * 0.85:
                pct = round((spent_cat / limit) * 100)
                suggestions.append(
                    f"Heads up: your {cat_name} spending has reached {pct}% of your ₹{int(limit):,} budget."
                )

    if monthly_income > 0 and total_spent > 0:
        savings_rate = round(((monthly_income - total_spent) / monthly_income) * 100, 1)
        if savings_rate >= 20:
            suggestions.append(
                f"You're currently retaining about {savings_rate}% of this month's income — a healthy buffer for your savings goals."
            )
        elif savings_rate > 0:
            suggestions.append(
                f"Your current savings margin is {savings_rate}%. Aiming for 15-20% over time can strengthen your emergency cushion."
            )

    if not suggestions:
        suggestions.append("Your spending looks steady so far. Keep logging transactions to unlock sharper insights.")

    return {
        "highestCategory": highest,
        "totalSpent": total_spent,
        "previousMonthTotal": prev_total,
        "monthChangePercent": mom_pct,
        "anomalies": anomalies[:5],
        "suggestions": suggestions[:5],
        "categoryBreakdown": breakdown,
    }


def answer_finance_question(question: str, context: dict) -> str:
    """Answer user questions strictly grounded in their own financial context."""
    q = (question or "").strip().lower()
    income = float(context.get("totalIncome", 0))
    expenses = float(context.get("totalExpenses", 0))
    savings = float(context.get("totalSavings", 0))
    balance = income - expenses
    breakdown = context.get("categoryBreakdown", [])
    budgets = context.get("budgets", [])
    prediction = context.get("predictedNextMonth", 0)

    if not q:
        return "Ask me anything about your expenses, top categories, budgets, or next month's estimate!"

    if "highest" in q or "most" in q or "top" in q:
        if breakdown:
            top = breakdown[0]
            return (
                f"Your highest spending category right now is **{top['category']}** at ₹{top['amount']:,.0f} "
                f"({top['share']}% of your total expenses)."
            )
        return "You haven't recorded any expenses yet, so there's no top category to highlight."

    if "spend" in q or "spent" in q or "expense" in q or "summary" in q or "month" in q:
        top_text = f" Your biggest area is {breakdown[0]['category']} (₹{breakdown[0]['amount']:,.0f})." if breakdown else ""
        return (
            f"This period, you've earned **₹{income:,.0f}**, spent **₹{expenses:,.0f}**, and have a remaining balance of "
            f"**₹{balance:,.0f}**.{top_text} Educational estimate only."
        )

    if "predict" in q or "next month" in q or "forecast" in q or "future" in q:
        return (
            f"Based on your historical spending trend, next month's estimated expenses are around **₹{prediction:,.0f}**. "
            "Remember, this is an educational ML estimate and not a guaranteed figure."
        )

    if "budget" in q:
        if not budgets:
            return "You haven't set a monthly category budget yet. Visit the Budgets page to set comfortable limits."
        near = [b for b in budgets if b.get("limit", 0) > 0 and (b.get("spent", 0) / b["limit"]) >= 0.8]
        if near:
            names = ", ".join(f"{b['name']} ({round(b['spent']/b['limit']*100)}%)" for b in near)
            return f"Keep an eye on these budgets nearing or exceeding their limit: **{names}**."
        return "All of your tracked category budgets are currently within safe limits — nice pacing!"

    if "save" in q or "saving" in q or "goal" in q:
        return (
            f"You currently have **₹{savings:,.0f}** allocated toward savings goals, with an active monthly balance of "
            f"**₹{max(0, balance):,.0f}**. Trimming 10% from your top spending category could add extra momentum."
        )

    return (
        f"Here's a quick snapshot of your account: Income **₹{income:,.0f}**, Expenses **₹{expenses:,.0f}**, "
        f"Balance **₹{balance:,.0f}**, and Savings **₹{savings:,.0f}**. You can ask about your highest expenses, "
        "monthly summary, budget status, or next month's forecast."
    )
