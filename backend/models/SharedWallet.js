const mongoose = require('mongoose');

const sharedExpenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    paidBy: { type: String, required: true, trim: true },
    participants: [{ type: String, trim: true }],
    category: { type: String, default: 'Other' },
    date: { type: Date, default: Date.now },
  },
  { _id: true }
);

const sharedWalletSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    members: [{ type: String, required: true, trim: true }],
    expenses: [sharedExpenseSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('SharedWallet', sharedWalletSchema);
