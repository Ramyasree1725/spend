const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ['Electricity', 'Internet', 'Mobile Recharge', 'Subscription', 'Rent', 'Other'],
      default: 'Subscription',
    },
    dueDate: { type: Date, required: true },
    recurring: { type: Boolean, default: true },
    status: { type: String, enum: ['upcoming', 'paid', 'overdue'], default: 'upcoming' },
    notes: { type: String, trim: true, maxlength: 200, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bill', billSchema);
