const request = require('supertest');
const express = require('express');

// Lightweight app wrapper using route handlers with mocked models for isolated unit/API verification
jest.mock('../models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  deleteOne: jest.fn(),
}));
jest.mock('../models/Notification', () => ({
  create: jest.fn(),
  find: jest.fn(),
  deleteMany: jest.fn(),
}));

const User = require('../models/User');
const Notification = require('../models/Notification');
const authRoutes = require('../routes/authRoutes');

const buildTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({ message: err.message });
  });
  return app;
};

describe('Auth API Routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/auth/register rejects invalid email', async () => {
    const app = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ananya',
      email: 'not-an-email',
      password: 'Password123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/valid email/i);
  });

  test('POST /api/auth/register rejects short password', async () => {
    const app = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ananya',
      email: 'ananya@example.com',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/at least 6 characters/i);
  });

  test('POST /api/auth/register returns 409 when email already exists', async () => {
    User.findOne.mockResolvedValue({ _id: 'u1', email: 'ananya@example.com' });
    const app = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'Password123',
    });
    expect(res.statusCode).toBe(409);
  });

  test('POST /api/auth/register creates user and returns JWT', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      _id: 'user_123',
      name: 'Ananya',
      email: 'ananya@example.com',
      role: 'user',
      currency: 'INR',
      theme: 'light',
      avatar: '',
      isActive: true,
      sessionVersion: 1,
      privacySettings: { analyticsOptIn: true, aiInsightsOptIn: true },
      notificationPreferences: { budgetAlerts: true },
      createdAt: new Date().toISOString(),
    });
    Notification.create.mockResolvedValue({});

    const app = buildTestApp();
    const res = await request(app).post('/api/auth/register').send({
      name: 'Ananya',
      email: 'ananya@example.com',
      password: 'Password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('ananya@example.com');
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'u1',
        email: 'ananya@example.com',
        isActive: true,
        comparePassword: jest.fn().mockResolvedValue(false),
      }),
    });

    const app = buildTestApp();
    const res = await request(app).post('/api/auth/login').send({
      email: 'ananya@example.com',
      password: 'WrongPassword',
    });
    expect(res.statusCode).toBe(401);
  });

  test('GET /api/auth/me requires Bearer token', async () => {
    const app = buildTestApp();
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });
});
