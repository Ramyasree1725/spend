const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: {
      type: String,
      enum: ['SIP', 'Mutual Fund', 'Fixed Deposit', 'Stocks', 'PPF', 'Gold', 'Other'],
      default: 'SIP',
    },
    investedAmount: { type: Number, required: true, min: 0 },
    currentValue: { type: Number, required: true, min: 0 },
    monthlySip: { type: Number, default: 0, min: 0 },
    expectedAnnualReturn: { type: Number, default: 12, min: 0, max: 100 },
    startDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Investment', investmentSchema);
