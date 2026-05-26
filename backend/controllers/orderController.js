const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const logger = require('../utils/logger');

const TAX_RATE = 0.18;
const FREE_SHIPPING_THRESHOLD = 500;
const SHIPPING_RATE = 50;

// Pure server-side price calculation — never trusts client-sent prices
const calculateOrderTotals = async (items, coupon = null) => {
  let subtotal = 0;

  for (const item of items) {
    // Always fetch price from DB
    const product = await Product.findById(item.product).select('price countInStock name isActive');
    if (!product || !product.isActive) throw new Error(`Product ${item.product} is unavailable`);
    if (product.countInStock < item.quantity)
      throw new Error(`Insufficient stock for ${product.name}`);

    item.price = product.price;     // lock in DB price
    item.name = product.name;
    subtotal += product.price * item.quantity;
  }

  const shippingPrice = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATE;
  const taxPrice = parseFloat((subtotal * TAX_RATE).toFixed(2));

  let discountAmount = 0;
  if (coupon) {
    if (coupon.type === 'percentage') {
      discountAmount = parseFloat(((subtotal * coupon.value) / 100).toFixed(2));
      if (coupon.maxDiscountAmount) discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
    } else {
      discountAmount = Math.min(coupon.value, subtotal);
    }
  }

  const totalPrice = parseFloat((subtotal + shippingPrice + taxPrice - discountAmount).toFixed(2));

  return { subtotal, shippingPrice, taxPrice, discountAmount, totalPrice };
};

// @desc  Create new order with atomic stock deduction
// @route POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No order items provided');
  }

  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!coupon || coupon.expiresAt < new Date()) {
      res.status(400);
      throw new Error('Invalid or expired coupon');
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      res.status(400);
      throw new Error('Coupon usage limit reached');
    }
    const alreadyUsed = coupon.redeemedBy.some((id) => id.toString() === req.user._id.toString());
    if (alreadyUsed) {
      res.status(400);
      throw new Error('You have already used this coupon');
    }
  }

  const totals = await calculateOrderTotals(items, coupon);

  // --- Atomic transaction: decrement stock + create order ---
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      // Decrement stock for each item
      for (const item of items) {
        const result = await Product.findOneAndUpdate(
          { _id: item.product, countInStock: { $gte: item.quantity } },
          { $inc: { countInStock: -item.quantity } },
          { session, new: true }
        );
        if (!result) {
          throw new Error(`Insufficient stock for product ${item.product}`);
        }
      }

      // Create order with server-calculated prices
      const [createdOrder] = await Order.create(
        [
          {
            user: req.user._id,
            items,
            shippingAddress,
            paymentMethod,
            couponCode: couponCode?.toUpperCase() || null,
            ...totals,
          },
        ],
        { session }
      );
      order = createdOrder;

      // Mark coupon as used (atomic add to redeemedBy set)
      if (coupon) {
        await Coupon.findByIdAndUpdate(
          coupon._id,
          { $inc: { usedCount: 1 }, $addToSet: { redeemedBy: req.user._id } },
          { session }
        );
      }

      // Clear user's cart
      await Cart.findOneAndDelete({ user: req.user._id }, { session });
    });
  } finally {
    session.endSession();
  }

  logger.info({ orderId: order._id, userId: req.user._id, total: totals.totalPrice }, 'Order created');
  res.status(201).json(order);
});

// @desc  Get logged-in user orders
// @route GET /api/orders/myorders
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select('items totalPrice orderStatus paymentStatus createdAt');
  res.json(orders);
});

// @desc  Get order by ID
// @route GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  // Customers can only view their own orders
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.json(order);
});

// @desc  Update order status (admin) — enforces state machine
// @route PUT /api/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (!order.canTransitionTo(status)) {
    res.status(400);
    throw new Error(
      `Cannot transition order from '${order.orderStatus}' to '${status}'`
    );
  }

  order.orderStatus = status;
  if (status === 'Delivered') order.deliveredAt = new Date();
  if (req.body.trackingNumber) order.trackingNumber = req.body.trackingNumber;

  const updated = await order.save();
  logger.info({ orderId: order._id, newStatus: status }, 'Order status updated');
  res.json(updated);
});

// @desc  Admin: get all orders
// @route GET /api/admin/orders
const getAllOrders = asyncHandler(async (req, res) => {
  const pageSize = 20;
  const page = Number(req.query.page) || 1;
  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(pageSize * (page - 1))
      .limit(pageSize),
    Order.countDocuments(filter),
  ]);

  res.json({ orders, page, pages: Math.ceil(total / pageSize), total });
});

module.exports = { createOrder, getMyOrders, getOrderById, updateOrderStatus, getAllOrders };
