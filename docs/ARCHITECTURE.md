# SmartSpend AI — Architecture, Security & Operations Guide

## 1. System Architecture
SmartSpend AI separates responsibilities across three application tiers plus MongoDB persistence:

```text
React Frontend (Vite + Tailwind + Recharts + jsPDF)
        │  REST / JSON + Bearer JWT
        ▼
Node.js + Express Backend (Auth, Validation, Business Logic, Owner Scoping)
        ├──► MongoDB (9 Collections: users, incomes, expenses, budgets, savingsGoals, bills, notifications, categories, feedback)
        └──► Python Flask AI Service (Scikit-learn: TF-IDF+LogReg, Linear/RF Regression, IsolationForest, Grounded Chat)
```

---

## 2. Database Collections & Ownership Model
Every user-scoped financial collection (`incomes`, `expenses`, `budgets`, `savingsGoals`, `bills`, `notifications`, `feedback`) stores an indexed `userId` reference to `users._id`.
- Every `GET`, `PUT`, and `DELETE` route queries with `{ _id: req.params.id, userId: req.user._id }` to prevent horizontal privilege escalation (IDOR).
- Admin routes (`/api/admin/*`) enforce both `protect` (valid JWT + active `sessionVersion`) and `requireAdmin` (`user.role === 'admin'`).

---

## 3. Security Controls Implemented
- **Password Hashing:** `bcryptjs` with salt rounds `12` in `User.js` pre-save hook.
- **Session Revocation:** JWT payload carries `sessionVersion`; changing password or calling `/api/auth/logout-all` increments `sessionVersion`, invalidating prior tokens.
- **HTTP Hardening:** `helmet`, strict `cors` origin configuration, and `express-rate-limit` (`400 req / 15 min` on `/api`).
- **Validation:** `express-validator` validates registration, login, password reset, and financial amounts (`> 0`).
- **Scope Boundary:** No real bank credentials, card PINs, or payment gateway secrets are collected or stored.

---

## 4. Running Tests & Containers

### Backend Tests (Jest + Supertest)
```bash
cd backend
npm install
npm test
```

### Python ML Tests (Pytest)
```bash
cd ai-service
pip install -r requirements.txt
pytest -v
```

### Full-Stack Docker Compose
```bash
docker compose up --build
```
Services exposed:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Python AI Service: `http://localhost:8000`
- MongoDB: `localhost:27017`
