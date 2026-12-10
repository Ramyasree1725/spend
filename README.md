# SmartSpend AI — Intelligent Personal Finance & Expense Management System

SmartSpend AI is a full-stack **MERN + Python Scikit-learn** personal finance platform designed with a clean, calm, human-centered UI. Track daily expenses, income, monthly budgets, bills, savings goals, reports, and AI-driven insights in one place.

---

## Project Structure

```text
spends/
├── ai-service/        # Python + Flask + Scikit-learn ML microservice (Categorizer, Predictor, Anomaly Detector, Chat)
├── backend/           # Node.js + Express + MongoDB REST API (9 Mongoose collections, JWT, bcrypt, Admin APIs)
├── frontend/          # React + Vite + Tailwind CSS + Recharts + jsPDF (23 routes, 20 modules, Instant Demo Mode)
├── .gitignore
└── README.md
```

---

## Quick Start (Run Locally)

### 1. Start the Python AI/ML Service (`ai-service/`)
```bash
cd ai-service
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python train.py
python app.py
```
The ML service runs on `http://127.0.0.1:8000` (auto-generates `datasets/synthetic_expenses.csv` and saves trained `.joblib` models + `models/metrics.json`).

### 2. Start the Node.js + Express Backend (`backend/`)
Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/smartspend_ai`) or set `MONGO_URI` in `backend/.env`.
```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```
The backend runs on `http://localhost:5000`.
Seeded demo credentials:
- **Normal User:** `ananya@smartspend.ai` / `Password123`
- **Admin:** `admin@smartspend.ai` / `AdminPassword123`

### 3. Start the React Frontend (`frontend/`)
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

> **Instant Demo Mode:** Even before starting MongoDB or the Python service, you can click **Demo User** or **Demo Admin** on the `/login` page to test every screen, chart, CRUD operation, AI categorization, prediction, chatbot, and CSV/PDF export locally in your browser.

---

## Implemented Modules & Pages
- **Public & Auth:** Landing (`/`), About (`/about`), Features (`/features`), Register (`/register`), Login (`/login`), Forgot/Reset Password (`/forgot-password`)
- **Core Finance:** Dashboard (`/dashboard`), Income (`/income`), Expenses (`/expenses`), Budgets (`/budgets`), Transactions (`/transactions`)
- **AI & ML:** AI Analyzer (`/ai-analyzer`), AI Assistant Chat (`/ai-chat`), Expense Predictions (`/predictions`)
- **Planning & Reports:** Savings Goals (`/savings`), Bills & Reminders (`/bills`), Financial Calendar (`/calendar`), Reports & CSV/PDF Export (`/reports`)
- **Account & Admin:** Notifications (`/notifications`), Profile (`/profile`), Settings & Privacy (`/settings`), Help & Support (`/support`), Admin Panel (`/admin`)
