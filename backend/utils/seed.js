require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const Bill = require('../models/Bill');
const Notification = require('../models/Notification');
const Feedback = require('../models/Feedback');

const DEFAULT_CATEGORIES = [
  { name: 'Food', type: 'expense', color: '#7C3AED', isDefault: true },
  { name: 'Travel', type: 'expense', color: '#2563EB', isDefault: true },
  { name: 'Shopping', type: 'expense', color: '#EC4899', isDefault: true },
  { name: 'Education', type: 'expense', color: '#0EA5E9', isDefault: true },
  { name: 'Entertainment', type: 'expense', color: '#F59E0B', isDefault: true },
  { name: 'Bills', type: 'expense', color: '#10B981', isDefault: true },
  { name: 'Healthcare', type: 'expense', color: '#EF4444', isDefault: true },
  { name: 'Other', type: 'expense', color: '#64748B', isDefault: true },
  { name: 'Salary', type: 'income', color: '#10B981', isDefault: true },
  { name: 'Freelancing', type: 'income', color: '#6366F1', isDefault: true },
];

const daysAgo = (days) => new Date(Date.now() - days * 86400000);
const daysAhead = (days) => new Date(Date.now() + days * 86400000);

async function seed() {
  await connectDB();

  for (const cat of DEFAULT_CATEGORIES) {
    await Category.findOneAndUpdate({ name: cat.name }, cat, { upsert: true });
  }

  let demoUser = await User.findOne({ email: 'ananya@smartspend.ai' });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Ananya Sharma',
      email: 'ananya@smartspend.ai',
      password: 'Password123',
      role: 'user',
      currency: 'INR',
    });
  }

  let adminUser = await User.findOne({ email: 'admin@smartspend.ai' });
  if (!adminUser) {
    adminUser = await User.create({
      name: 'SmartSpend Admin',
      email: 'admin@smartspend.ai',
      password: 'AdminPassword123',
      role: 'admin',
      currency: 'INR',
    });
  }

  const existingExpenses = await Expense.countDocuments({ userId: demoUser._id });
  if (existingExpenses === 0) {
    await Income.insertMany([
      { userId: demoUser._id, title: 'Monthly Tech Salary', amount: 42000, category: 'Salary', date: daysAgo(9), description: 'December salary credit' },
      { userId: demoUser._id, title: 'UI Design Freelance', amount: 8500, category: 'Freelancing', date: daysAgo(4), description: 'Landing page project' },
      { userId: demoUser._id, title: 'Monthly Tech Salary', amount: 42000, category: 'Salary', date: daysAgo(39), description: 'November salary credit' },
      { userId: demoUser._id, title: 'Monthly Tech Salary', amount: 40000, category: 'Salary', date: daysAgo(69), description: 'October salary credit' },
    ]);

    await Expense.insertMany([
      { userId: demoUser._id, title: 'Organic Vegetables & Groceries', amount: 1450, category: 'Food', paymentType: 'UPI', date: daysAgo(1), description: 'Weekly kitchen groceries' },
      { userId: demoUser._id, title: 'Metro Smart Card Recharge', amount: 600, category: 'Travel', paymentType: 'UPI', date: daysAgo(2), description: 'Daily commute travel' },
      { userId: demoUser._id, title: 'College Reference Books', amount: 1850, category: 'Education', paymentType: 'Card', date: daysAgo(3), description: 'Machine learning & React study guides' },
      { userId: demoUser._id, title: 'Electricity & Fiber Internet', amount: 2350, category: 'Bills', paymentType: 'NetBanking', date: daysAgo(5), description: 'Monthly utility bills' },
      { userId: demoUser._id, title: 'Weekend Movie & Dinner', amount: 1120, category: 'Entertainment', paymentType: 'Card', date: daysAgo(6), description: 'Friends outing' },
      { userId: demoUser._id, title: 'Winter Jacket & Sneakers', amount: 5400, category: 'Shopping', paymentType: 'Card', date: daysAgo(7), description: 'Seasonal wardrobe upgrade' },
      { userId: demoUser._id, title: 'Pharmacy Health Checkup', amount: 950, category: 'Healthcare', paymentType: 'UPI', date: daysAgo(8), description: 'Vitamins and consultation' },
      { userId: demoUser._id, title: 'November Groceries & Cafe', amount: 4200, category: 'Food', paymentType: 'UPI', date: daysAgo(34), description: 'Monthly food expenses' },
      { userId: demoUser._id, title: 'November Fuel & Cabs', amount: 2100, category: 'Travel', paymentType: 'UPI', date: daysAgo(37), description: 'Commute' },
      { userId: demoUser._id, title: 'November Online Course', amount: 2999, category: 'Education', paymentType: 'Card', date: daysAgo(41), description: 'Python certification' },
      { userId: demoUser._id, title: 'October Groceries & Dining', amount: 3900, category: 'Food', paymentType: 'UPI', date: daysAgo(64), description: 'Monthly food' },
      { userId: demoUser._id, title: 'October Utilities & Rent Share', amount: 4800, category: 'Bills', paymentType: 'NetBanking', date: daysAgo(68), description: 'Bills' },
    ]);

    const now = new Date();
    await Budget.findOneAndUpdate(
      { userId: demoUser._id, month: now.getMonth() + 1, year: now.getFullYear() },
      {
        userId: demoUser._id,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        totalBudget: 20000,
        categories: [
          { name: 'Food', limit: 4500 },
          { name: 'Travel', limit: 2500 },
          { name: 'Shopping', limit: 4000 },
          { name: 'Education', limit: 3500 },
          { name: 'Bills', limit: 3500 },
          { name: 'Entertainment', limit: 2000 },
        ],
      },
      { upsert: true }
    );

    await SavingsGoal.insertMany([
      { userId: demoUser._id, title: 'New MacBook / Laptop', targetAmount: 65000, savedAmount: 38000, targetDate: daysAhead(120), category: 'Tech' },
      { userId: demoUser._id, title: 'Emergency Cushion', targetAmount: 50000, savedAmount: 32500, targetDate: daysAhead(180), category: 'Security' },
      { userId: demoUser._id, title: 'Certification & Upskilling', targetAmount: 20000, savedAmount: 14000, targetDate: daysAhead(75), category: 'Education' },
    ]);

    await Bill.insertMany([
      { userId: demoUser._id, title: 'BESCOM Electricity Bill', amount: 1450, category: 'Electricity', dueDate: daysAhead(4), recurring: true, status: 'upcoming' },
      { userId: demoUser._id, title: 'ACT Fibernet Broadband', amount: 999, category: 'Internet', dueDate: daysAhead(8), recurring: true, status: 'upcoming' },
      { userId: demoUser._id, title: 'Jio Mobile Postpaid', amount: 599, category: 'Mobile Recharge', dueDate: daysAgo(2), recurring: true, status: 'paid' },
      { userId: demoUser._id, title: 'Spotify & Cloud Storage', amount: 329, category: 'Subscription', dueDate: daysAhead(12), recurring: true, status: 'upcoming' },
    ]);

    await Notification.insertMany([
      { userId: demoUser._id, type: 'budget', title: 'Shopping budget exceeded', message: 'Your Shopping expenses (₹5,400) crossed your ₹4,000 category limit this month.' },
      { userId: demoUser._id, type: 'bill', title: 'Electricity bill due in 4 days', message: 'Reminder: BESCOM Electricity Bill (₹1,450) is scheduled soon.' },
      { userId: demoUser._id, type: 'anomaly', title: 'Unusual spend flagged', message: 'Winter Jacket & Sneakers (₹5,400) was higher than your typical purchase.' },
    ]);

    await Feedback.create({
      userId: demoUser._id,
      subject: 'Love the AI expense categorization!',
      type: 'feedback',
      message: 'Auto-categorizing grocery and metro expenses saves me so much time.',
      status: 'resolved',
      adminReply: 'Thank you Ananya! Glad SmartSpend AI helps your daily routine.',
    });
  }

  console.log('Seed completed successfully.');
  console.log('Demo User: ananya@smartspend.ai / Password123');
  console.log('Demo Admin: admin@smartspend.ai / AdminPassword123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
