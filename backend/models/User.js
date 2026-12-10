const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    currency: { type: String, enum: ['INR', 'USD', 'EUR'], default: 'INR' },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    avatar: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    sessionVersion: { type: Number, default: 1 },
    resetToken: { type: String, default: null, select: false },
    resetTokenExpiry: { type: Date, default: null, select: false },
    privacySettings: {
      analyticsOptIn: { type: Boolean, default: true },
      aiInsightsOptIn: { type: Boolean, default: true },
    },
    notificationPreferences: {
      budgetAlerts: { type: Boolean, default: true },
      billReminders: { type: Boolean, default: true },
      unusualSpending: { type: Boolean, default: true },
      monthlyReport: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
