const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');
const Cart = require('../models/Cart');

// @desc  Validate and apply coupon to cart
// @route POST /api/coupons/apply
const applyCoupon = asyncHandler(async (req, res) => {
  const { code, cartTotal } = req.body;

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

  if (!coupon || coupon.expiresAt < new Date()) {
    res.status(400);
    throw new Error('Invalid or expired coupon');
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon usage limit has been reached');
  }

  if (req.user) {
    const alreadyUsed = coupon.redeemedBy.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (alreadyUsed) {
      res.status(400);
      throw new Error('You have already used this coupon');
    }
  }

  if (cartTotal < coupon.minOrderAmount) {
    res.status(400);
    throw new Error(`Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`);
  }

  // Calculate discount
  let discountAmount = 0;
  if (coupon.type === 'percentage') {
    discountAmount = parseFloat(((cartTotal * coupon.value) / 100).toFixed(2));
    if (coupon.maxDiscountAmount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    }
  } else {
    discountAmount = Math.min(coupon.value, cartTotal);
  }

  res.json({
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discountAmount,
    isCumulative: coupon.isCumulative,
  });
});

// @desc  Admin: create coupon
// @route POST /api/coupons
const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json(coupon);
});

// @desc  Admin: get all coupons
// @route GET /api/coupons
const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json(coupons);
});

// @desc  Admin: deactivate coupon
// @route PUT /api/coupons/:id/deactivate
const deactivateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  res.json(coupon);
});

module.exports = { applyCoupon, createCoupon, getCoupons, deactivateCoupon };
