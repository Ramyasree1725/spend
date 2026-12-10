const mongoose = require('mongoose');

const netWorthItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    kind: { type: String, enum: ['asset', 'liability'], required: true },
    category: { type: String, trim: true, default: 'Bank' },
    amount: { type: Number, required: true, min: 0 },
    notes: { type: String, trim: true, maxlength: 250, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NetWorthItem', netWorthItemSchema);
