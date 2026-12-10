"""Data generation and preprocessing helpers for SmartSpend AI ML models."""

from __future__ import annotations

import os
import random
from datetime import datetime, timedelta
import numpy as np
import pandas as pd


CATEGORY_PHRASES: dict[str, list[str]] = {
    "Food": [
        "Bought fresh vegetables and fruits",
        "Grocery store weekly essentials",
        "Lunch with colleagues at cafe",
        "Dinner order from restaurant",
        "Morning coffee and breakfast",
        "Milk bread eggs from supermarket",
        "Weekend family dinner",
        "Snacks and bakery items",
        "Street food and evening tea",
        "Monthly rice dal and cooking oil",
    ],
    "Travel": [
        "City bus ticket pass",
        "Metro train smart card recharge",
        "Auto rickshaw ride to office",
        "Cab fare to railway station",
        "Petrol fuel refill for bike",
        "Intercity train ticket booking",
        "Flight ticket home visit",
        "Highway toll and parking fee",
        "Cab ride from airport",
        "Daily commute cab sharing",
    ],
    "Shopping": [
        "New running shoes online",
        "Casual cotton shirts and jeans",
        "Birthday gift for friend",
        "Home kitchen storage containers",
        "Phone charger and earphones",
        "Skincare and personal care items",
        "Winter jacket discount sale",
        "Backpack for daily use",
        "Wristwatch strap replacement",
        "Bed sheets and pillow covers",
    ],
    "Education": [
        "College textbooks and reference guides",
        "Online Python course subscription",
        "Notebooks pens and stationery",
        "Semester exam registration fee",
        "Library membership renewal",
        "Certification practice test",
        "Printouts and project binding",
        "Workshop registration fee",
        "Data science study materials",
        "Tuition coaching monthly fee",
    ],
    "Entertainment": [
        "Weekend movie ticket and popcorn",
        "OTT streaming monthly plan",
        "Music streaming subscription",
        "Bowling alley hangout with friends",
        "Video game digital purchase",
        "Concert live show pass",
        "Amusement park entry ticket",
        "Bookstore novel purchase",
        "Comedy club evening show",
        "Sports match stadium ticket",
    ],
    "Bills": [
        "Monthly electricity bill payment",
        "Home broadband internet bill",
        "Prepaid mobile recharge plan",
        "Cooking gas cylinder refill",
        "Apartment water maintenance bill",
        "DTH television monthly recharge",
        "Postpaid mobile phone bill",
        "House rent monthly transfer",
        "Society maintenance charges",
        "Cloud storage subscription bill",
    ],
    "Healthcare": [
        "Pharmacy medicines and vitamins",
        "Doctor consultation clinic fee",
        "Annual blood test health checkup",
        "Dental cleaning appointment",
        "Eye checkup and lens solution",
        "First aid kit and bandages",
        "Physiotherapy session fee",
        "Diagnostic lab scan fee",
        "Fever prescription tablets",
        "Health supplement nutrition pack",
    ],
    "Other": [
        "Charity donation local shelter",
        "Courier parcel shipping fee",
        "Passport renewal document fee",
        "Pet food and grooming supplies",
        "Bank locker annual fee",
        "Laundry and dry cleaning",
        "House key duplicate service",
        "Tailor alteration charges",
        "Miscellaneous household repair",
        "Emergency cash withdrawal expense",
    ],
}

PAYMENT_TYPES = ["UPI", "Card", "Cash", "NetBanking"]


def generate_synthetic_dataset(
    output_path: str | None = None,
    num_months: int = 24,
    seed: int = 42,
) -> pd.DataFrame:
    """Create a realistic synthetic personal-finance dataset for training & evaluation."""
    rng = random.Random(seed)
    np_rng = np.random.default_rng(seed)

    rows: list[dict] = []
    start_date = datetime(2025, 1, 1)

    category_ranges = {
        "Food": (120, 1800),
        "Travel": (40, 1500),
        "Shopping": (300, 3500),
        "Education": (250, 4000),
        "Entertainment": (150, 1400),
        "Bills": (400, 4500),
        "Healthcare": (200, 2800),
        "Other": (100, 1200),
    }

    for m_idx in range(num_months):
        month_start = start_date + timedelta(days=30 * m_idx)
        monthly_income = round(25000 + m_idx * 350 + float(np_rng.normal(0, 1200)), 2)
        tx_count = rng.randint(24, 34)
        month_rows: list[dict] = []

        for _ in range(tx_count):
            cat = rng.choice(list(CATEGORY_PHRASES.keys()))
            phrase = rng.choice(CATEGORY_PHRASES[cat])
            low, high = category_ranges[cat]
            amount = round(rng.uniform(low, high), 2)
            # Inject ~4% unusual spike transactions for anomaly training
            if rng.random() < 0.04:
                amount = round(amount * rng.uniform(3.0, 4.5), 2)

            day_offset = rng.randint(0, 27)
            tx_date = month_start + timedelta(days=day_offset)

            month_rows.append(
                {
                    "Date": tx_date.strftime("%Y-%m-%d"),
                    "Description": phrase,
                    "Amount": amount,
                    "Category": cat,
                    "Payment_Type": rng.choice(PAYMENT_TYPES),
                    "Day": tx_date.day,
                    "Month": tx_date.month,
                    "Year": tx_date.year,
                    "Income": monthly_income,
                }
            )

        month_total = round(sum(r["Amount"] for r in month_rows), 2)
        for r in month_rows:
            r["Total_Expenses"] = month_total
        rows.extend(month_rows)

    df = pd.DataFrame(rows)
    if output_path:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)
        df.to_csv(output_path, index=False)
    return df


def build_monthly_series(df: pd.DataFrame) -> pd.DataFrame:
    """Aggregate transaction rows into monthly features for expense forecasting."""
    df = df.copy()
    df["Date"] = pd.to_datetime(df["Date"])
    df["YearMonth"] = df["Date"].dt.to_period("M")

    monthly = (
        df.groupby("YearMonth")
        .agg(
            total_expenses=("Amount", "sum"),
            tx_count=("Amount", "count"),
            avg_tx=("Amount", "mean"),
            income=("Income", "first"),
        )
        .reset_index()
        .sort_values("YearMonth")
    )

    monthly["month_num"] = monthly["YearMonth"].dt.month
    monthly["trend_idx"] = np.arange(len(monthly))
    monthly["lag_1"] = monthly["total_expenses"].shift(1).bfill()
    monthly["lag_2"] = monthly["total_expenses"].shift(2).bfill()
    monthly["rolling_3"] = (
        monthly["total_expenses"].rolling(window=3, min_periods=1).mean().shift(1).bfill()
    )
    return monthly
