import axios from 'axios';
import {
  createDemoId,
  demoAnalyze,
  demoCategorize,
  demoChat,
  demoPredictions,
  loadDemoState,
  saveDemoState,
} from './demoStore';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const http = axios.create({
  baseURL: API_BASE,
  timeout: 8000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartspend_token');
  if (token && token !== 'DEMO_MODE_TOKEN') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const isDemoMode = () => localStorage.getItem('smartspend_mode') === 'demo';

const demoAuthUser = () => {
  const raw = localStorage.getItem('smartspend_user');
  return raw ? JSON.parse(raw) : null;
};

export const api = {
  // Auth
  async login(credentials) {
    const { data } = await http.post('/auth/login', credentials);
    localStorage.setItem('smartspend_mode', 'api');
    return data;
  },
  async register(payload) {
    const { data } = await http.post('/auth/register', payload);
    localStorage.setItem('smartspend_mode', 'api');
    return data;
  },
  async forgotPassword(email) {
    if (isDemoMode()) {
      return { message: 'Demo reset code generated.', demoResetCode: 'SMART9' };
    }
    const { data } = await http.post('/auth/forgot-password', { email });
    return data;
  },
  async resetPassword(payload) {
    if (isDemoMode()) {
      return { message: 'Password updated in Demo Mode! You can now sign in.' };
    }
    const { data } = await http.post('/auth/reset-password', payload);
    return data;
  },
  async updateProfile(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const current = demoAuthUser();
      const updated = { ...current, ...payload };
      state.users = state.users.map((u) => (u.id === current.id ? updated : u));
      saveDemoState(state);
      localStorage.setItem('smartspend_user', JSON.stringify(updated));
      return { user: updated };
    }
    const { data } = await http.put('/auth/profile', payload);
    return data;
  },
  async changePassword(payload) {
    if (isDemoMode()) return { message: 'Password updated in Demo Mode.' };
    const { data } = await http.post('/auth/change-password', payload);
    return data;
  },
  async logoutAllSessions() {
    if (isDemoMode()) return { message: 'All demo sessions cleared.' };
    const { data } = await http.post('/auth/logout-all');
    return data;
  },
  async exportData() {
    if (isDemoMode()) {
      const state = loadDemoState();
      return { exportedAt: new Date().toISOString(), profile: demoAuthUser(), ...state };
    }
    const { data } = await http.get('/auth/export-data');
    return data;
  },
  async deleteAccount() {
    if (isDemoMode()) return { message: 'Demo session deleted.' };
    const { data } = await http.delete('/auth/account');
    return data;
  },

  // Dashboard
  async getDashboard() {
    if (isDemoMode()) {
      const state = loadDemoState();
      const now = new Date();
      const totalIncome = state.incomes.reduce((s, i) => s + Number(i.amount), 0);
      const totalExpenses = state.expenses.reduce((s, e) => s + Number(e.amount), 0);
      const totalSavings = state.goals.reduce((s, g) => s + Number(g.savedAmount), 0);
      const monthlyIncome = state.incomes
        .filter((i) => new Date(i.date).getMonth() === now.getMonth() && new Date(i.date).getFullYear() === now.getFullYear())
        .reduce((s, i) => s + Number(i.amount), 0);
      const monthlyExpense = state.expenses
        .filter((e) => new Date(e.date).getMonth() === now.getMonth() && new Date(e.date).getFullYear() === now.getFullYear())
        .reduce((s, e) => s + Number(e.amount), 0);
      const budget = state.budgets[0] || null;
      const recentTransactions = [
        ...state.incomes.map((i) => ({ ...i, txType: 'income' })),
        ...state.expenses.map((e) => ({ ...e, txType: 'expense' })),
      ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 8);
      return {
        summary: {
          totalIncome,
          totalExpenses,
          availableBalance: totalIncome - totalExpenses,
          totalSavings,
          monthlyIncome,
          monthlyExpense,
          monthlyBudget: budget?.totalBudget || 0,
        },
        budget,
        goals: state.goals,
        upcomingBills: state.bills.filter((b) => b.status !== 'paid').slice(0, 5),
        recentTransactions,
        analysis: demoAnalyze(state.expenses, budget?.categories || [], monthlyIncome || totalIncome),
        unreadNotifications: state.notifications.filter((n) => !n.isRead).length,
      };
    }
    const { data } = await http.get('/dashboard');
    return data;
  },

  // Incomes
  async getIncomes() {
    if (isDemoMode()) return loadDemoState().incomes;
    const { data } = await http.get('/incomes');
    return data;
  },
  async addIncome(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const item = { _id: createDemoId(), ...payload, amount: Number(payload.amount) };
      state.incomes.unshift(item);
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/incomes', payload);
    return data;
  },
  async updateIncome(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.incomes = state.incomes.map((i) => (i._id === id ? { ...i, ...payload, amount: Number(payload.amount) } : i));
      saveDemoState(state);
      return state.incomes.find((i) => i._id === id);
    }
    const { data } = await http.put(`/incomes/${id}`, payload);
    return data;
  },
  async deleteIncome(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.incomes = state.incomes.filter((i) => i._id !== id);
      saveDemoState(state);
      return { message: 'Deleted' };
    }
    const { data } = await http.delete(`/incomes/${id}`);
    return data;
  },

  // Expenses
  async getExpenses() {
    if (isDemoMode()) return loadDemoState().expenses;
    const { data } = await http.get('/expenses');
    return data;
  },
  async addExpense(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const item = { _id: createDemoId(), ...payload, amount: Number(payload.amount) };
      state.expenses.unshift(item);
      const avg = state.expenses.reduce((s, e) => s + Number(e.amount), 0) / state.expenses.length;
      if (item.amount > avg * 2.2) {
        state.notifications.unshift({
          _id: createDemoId(),
          type: 'anomaly',
          title: 'Unusual expense detected',
          message: `"${item.title}" (₹${item.amount.toLocaleString('en-IN')}) is significantly higher than your typical expense.`,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/expenses', payload);
    return data;
  },
  async updateExpense(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.expenses = state.expenses.map((e) => (e._id === id ? { ...e, ...payload, amount: Number(payload.amount) } : e));
      saveDemoState(state);
      return state.expenses.find((e) => e._id === id);
    }
    const { data } = await http.put(`/expenses/${id}`, payload);
    return data;
  },
  async deleteExpense(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.expenses = state.expenses.filter((e) => e._id !== id);
      saveDemoState(state);
      return { message: 'Deleted' };
    }
    const { data } = await http.delete(`/expenses/${id}`);
    return data;
  },

  // Budgets
  async getBudgets() {
    if (isDemoMode()) return loadDemoState().budgets;
    const { data } = await http.get('/budgets');
    return data;
  },
  async saveBudget(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const idx = state.budgets.findIndex((b) => b.month === payload.month && b.year === payload.year);
      const item = { _id: idx >= 0 ? state.budgets[idx]._id : createDemoId(), ...payload };
      if (idx >= 0) state.budgets[idx] = item;
      else state.budgets.unshift(item);
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/budgets', payload);
    return data;
  },

  // Savings Goals
  async getGoals() {
    if (isDemoMode()) return loadDemoState().goals;
    const { data } = await http.get('/goals');
    return data;
  },
  async addGoal(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const item = { _id: createDemoId(), ...payload, targetAmount: Number(payload.targetAmount), savedAmount: Number(payload.savedAmount || 0) };
      state.goals.push(item);
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/goals', payload);
    return data;
  },
  async updateGoal(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.goals = state.goals.map((g) => (g._id === id ? { ...g, ...payload } : g));
      saveDemoState(state);
      return state.goals.find((g) => g._id === id);
    }
    const { data } = await http.put(`/goals/${id}`, payload);
    return data;
  },
  async deleteGoal(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.goals = state.goals.filter((g) => g._id !== id);
      saveDemoState(state);
      return { message: 'Deleted' };
    }
    const { data } = await http.delete(`/goals/${id}`);
    return data;
  },

  // Bills
  async getBills() {
    if (isDemoMode()) return loadDemoState().bills;
    const { data } = await http.get('/bills');
    return data;
  },
  async addBill(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const item = { _id: createDemoId(), ...payload, amount: Number(payload.amount) };
      state.bills.push(item);
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/bills', payload);
    return data;
  },
  async updateBill(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.bills = state.bills.map((b) => (b._id === id ? { ...b, ...payload } : b));
      saveDemoState(state);
      return state.bills.find((b) => b._id === id);
    }
    const { data } = await http.put(`/bills/${id}`, payload);
    return data;
  },
  async deleteBill(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.bills = state.bills.filter((b) => b._id !== id);
      saveDemoState(state);
      return { message: 'Deleted' };
    }
    const { data } = await http.delete(`/bills/${id}`);
    return data;
  },

  // Notifications
  async getNotifications() {
    if (isDemoMode()) return loadDemoState().notifications;
    const { data } = await http.get('/notifications');
    return data;
  },
  async markNotificationRead(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.notifications = state.notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n));
      saveDemoState(state);
      return { ok: true };
    }
    const { data } = await http.put(`/notifications/${id}/read`);
    return data;
  },
  async markAllNotificationsRead() {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.notifications = state.notifications.map((n) => ({ ...n, isRead: true }));
      saveDemoState(state);
      return { ok: true };
    }
    const { data } = await http.put('/notifications/read-all');
    return data;
  },

  // AI
  async categorize(description) {
    if (isDemoMode()) return demoCategorize(description);
    const { data } = await http.post('/ai/categorize', { description });
    return data;
  },
  async getAnalysis() {
    if (isDemoMode()) {
      const state = loadDemoState();
      const totalIncome = state.incomes.reduce((s, i) => s + Number(i.amount), 0);
      return demoAnalyze(state.expenses, state.budgets[0]?.categories || [], totalIncome);
    }
    const { data } = await http.get('/ai/analyze');
    return data;
  },
  async getPredictions() {
    if (isDemoMode()) return demoPredictions(loadDemoState().expenses);
    const { data } = await http.get('/ai/predictions');
    return data;
  },
  async askChatbot(question) {
    if (isDemoMode()) return { reply: demoChat(question, loadDemoState()) };
    const { data } = await http.post('/ai/chat', { question });
    return data;
  },

  // Feedback & Support
  async getMyFeedback() {
    if (isDemoMode()) return loadDemoState().feedback;
    const { data } = await http.get('/feedback');
    return data;
  },
  async submitFeedback(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const user = demoAuthUser();
      const item = {
        _id: createDemoId(),
        userId: { name: user?.name || 'User', email: user?.email || '' },
        ...payload,
        status: 'open',
        adminReply: '',
        createdAt: new Date().toISOString(),
      };
      state.feedback.unshift(item);
      saveDemoState(state);
      return item;
    }
    const { data } = await http.post('/feedback', payload);
    return data;
  },

  // Admin
  async getAdminStats() {
    if (isDemoMode()) {
      const state = loadDemoState();
      const usage = {};
      for (const e of state.expenses) usage[e.category] = (usage[e.category] || 0) + 1;
      return {
        totalUsers: state.users.length,
        activeUsers: state.users.filter((u) => u.isActive).length,
        totalTransactions: state.expenses.length + state.incomes.length,
        openFeedback: state.feedback.filter((f) => f.status !== 'resolved').length,
        totalVolume: state.expenses.reduce((s, e) => s + Number(e.amount), 0),
        categoryUsage: Object.entries(usage).map(([name, count]) => ({ name, count })),
      };
    }
    const { data } = await http.get('/admin/stats');
    return data;
  },
  async getAdminUsers() {
    if (isDemoMode()) return loadDemoState().users;
    const { data } = await http.get('/admin/users');
    return data;
  },
  async updateAdminUser(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.users = state.users.map((u) => (u.id === id || u._id === id ? { ...u, ...payload } : u));
      saveDemoState(state);
      return state.users.find((u) => u.id === id || u._id === id);
    }
    const { data } = await http.put(`/admin/users/${id}`, payload);
    return data;
  },
  async getCategories() {
    if (isDemoMode()) return loadDemoState().categories;
    const { data } = await http.get('/categories');
    return data;
  },
  async addCategory(payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      const cat = { _id: createDemoId(), ...payload };
      state.categories.push(cat);
      saveDemoState(state);
      return cat;
    }
    const { data } = await http.post('/admin/categories', payload);
    return data;
  },
  async deleteCategory(id) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.categories = state.categories.filter((c) => c._id !== id);
      saveDemoState(state);
      return { ok: true };
    }
    const { data } = await http.delete(`/admin/categories/${id}`);
    return data;
  },
  async getAdminFeedback() {
    if (isDemoMode()) return loadDemoState().feedback;
    const { data } = await http.get('/admin/feedback');
    return data;
  },
  async updateAdminFeedback(id, payload) {
    if (isDemoMode()) {
      const state = loadDemoState();
      state.feedback = state.feedback.map((f) => (f._id === id ? { ...f, ...payload } : f));
      saveDemoState(state);
      return state.feedback.find((f) => f._id === id);
    }
    const { data } = await http.put(`/admin/feedback/${id}`, payload);
    return data;
  },
};
