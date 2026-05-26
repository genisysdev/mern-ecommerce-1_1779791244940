const asyncHandler = require('express-async-handler');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');
const logger = require('../utils/logger');

// @desc  Create Stripe Payment Intent
// @route POST /api/payment/create-intent
const createPaymentIntent = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  if (order.paymentStatus === 'Paid') {
    res.status(400);
    throw new Error('Order already paid');
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(order.totalPrice * 100), // convert to paise/cents
    currency: 'inr',
    metadata: {
      orderId: order._id.toString(),
      userId: req.user._id.toString(),
    },
  });

  // Store the paymentIntentId on the order
  order.stripePaymentIntentId = paymentIntent.id;
  await order.save();

  logger.info({ orderId: order._id, paymentIntentId: paymentIntent.id }, 'Payment intent created');

  res.json({ clientSecret: paymentIntent.client_secret });
});

// @desc  Stripe webhook handler — verifies signature before updating order
// @route POST /api/payment/webhook
const handleWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // req.body must be raw buffer (registered before express.json in server.js)
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error({ err: err.message }, 'Webhook signature verification failed');
    return res.status(400).json({ message: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const order = await Order.findOne({ stripePaymentIntentId: paymentIntent.id });

    if (order) {
      order.paymentStatus = 'Paid';
      order.orderStatus = 'Confirmed';
      order.paidAt = new Date();
      await order.save();
      logger.info({ orderId: order._id }, 'Payment confirmed via webhook');
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    const order = await Order.findOne({ stripePaymentIntentId: paymentIntent.id });

    if (order) {
      order.paymentStatus = 'Failed';
      await order.save();
      logger.warn({ orderId: order._id }, 'Payment failed via webhook');
    }
  }

  res.json({ received: true });
});

module.exports = { createPaymentIntent, handleWebhook };
