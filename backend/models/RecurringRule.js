const mongoose = require('mongoose');

const recurringRuleSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    txType: { type: String, enum: ['income', 'expense'], default: 'expense' },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true, trim: true, default: 'Bills' },
    frequency: { type: String, enum: ['weekly', 'monthly', 'yearly'], default: 'monthly' },
    nextRunDate: { type: Date, required: true, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RecurringRule', recurringRuleSchema);
