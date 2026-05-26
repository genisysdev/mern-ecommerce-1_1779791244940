const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number, default: null }, // cap for percentage coupons
    usageLimit: { type: Number, default: null },        // null = unlimited
    usedCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1 },
    redeemedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, required: true },
    isCumulative: { type: Boolean, default: false },    // can it stack with product discounts?
    discountPriority: { type: Number, default: 1 },
  },
  { timestamps: true }
);

couponSchema.index({ code: 1 });
couponSchema.index({ expiresAt: 1, isActive: 1 });

module.exports = mongoose.model('Coupon', couponSchema);
