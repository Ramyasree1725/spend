const request = require('supertest');
const express = require('express');
const jwt = require('jsonwebtoken');

jest.mock('../models/User', () => ({
  findById: jest.fn(),
}));
jest.mock('../models/Income', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
}));
jest.mock('../models/Expense', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
}));
jest.mock('../models/Budget', () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
}));
jest.mock('../models/SavingsGoal', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
}));
jest.mock('../models/Bill', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  findOneAndDelete: jest.fn(),
}));
jest.mock('../models/Notification', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  updateMany: jest.fn(),
}));
jest.mock('../models/Category', () => ({
  find: jest.fn(),
}));

const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const { getJwtSecret } = require('../middleware/auth');
const financeRoutes = require('../routes/financeRoutes');
const aiService = require('../services/aiService');

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api', financeRoutes);
  app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ message: err.message });
  });
  return app;
};

describe('Finance & Ownership API Routes', () => {
  const mockUser = {
    _id: 'user_abc',
    role: 'user',
    isActive: true,
    sessionVersion: 1,
    notificationPreferences: { budgetAlerts: false, unusualSpending: false },
  };
  let token;

  beforeEach(() => {
    jest.clearAllMocks();
    User.findById.mockResolvedValue(mockUser);
    token = jwt.sign({ id: mockUser._id, role: 'user', sessionVersion: 1 }, getJwtSecret());
  });

  test('GET /api/expenses returns expenses scoped to authenticated user', async () => {
    const sortMock = jest.fn().mockResolvedValue([{ _id: 'e1', title: 'Groceries', amount: 450 }]);
    Expense.find.mockReturnValue({ sort: sortMock });

    const app = buildApp();
    const res = await request(app)
      .get('/api/expenses')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(Expense.find).toHaveBeenCalledWith({ userId: 'user_abc' });
    expect(res.body).toHaveLength(1);
  });

  test('POST /api/expenses validates positive amount', async () => {
    const app = buildApp();
    const res = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Coffee', amount: -50 });

    expect(res.statusCode).toBe(400);
  });

  test('DELETE /api/expenses/:id returns 404 when record belongs to another user', async () => {
    Expense.findOneAndDelete.mockResolvedValue(null);
    const app = buildApp();
    const res = await request(app)
      .delete('/api/expenses/other_users_id')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
    expect(Expense.findOneAndDelete).toHaveBeenCalledWith({
      _id: 'other_users_id',
      userId: 'user_abc',
    });
  });

  test('POST /api/incomes creates user-owned income entry', async () => {
    Income.create.mockResolvedValue({ _id: 'inc1', userId: 'user_abc', title: 'Salary', amount: 30000 });
    const app = buildApp();
    const res = await request(app)
      .post('/api/incomes')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Salary', amount: 30000, category: 'Salary' });

    expect(res.statusCode).toBe(201);
    expect(Income.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user_abc', title: 'Salary', amount: 30000 })
    );
  });

  test('POST /api/budgets upserts monthly budget for user', async () => {
    Budget.findOneAndUpdate.mockResolvedValue({ totalBudget: 20000, month: 12, year: 2026 });
    const app = buildApp();
    const res = await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${token}`)
      .send({ month: 12, year: 2026, totalBudget: 20000, categories: [{ name: 'Food', limit: 4000 }] });

    expect(res.statusCode).toBe(201);
    expect(res.body.totalBudget).toBe(20000);
  });

  test('AI fallback categorizer handles common descriptions cleanly', async () => {
    const res = await aiService.categorizeExpense('Bought fresh vegetables and milk');
    expect(res.category).toBe('Food');
    expect(res.confidence).toBeGreaterThan(0.5);
  });
});
