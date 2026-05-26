const mongoose = require('mongoose');

// Valid order status transitions — enforced in the controller
const ORDER_STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
  Refunded: [],
};

const PAYMENT_STATUS = ['Pending', 'Paid', 'Failed', 'Refunded'];

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  image: { type: String },
  price: { type: Number, required: true },       // price locked at time of order
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [orderItemSchema],
    shippingAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    subtotal: { type: Number, required: true },
    shippingPrice: { type: Number, required: true, default: 0 },
    taxPrice: { type: Number, required: true, default: 0 },
    discountAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: Object.keys(ORDER_STATUS_TRANSITIONS),
      default: 'Pending',
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUS,
      default: 'Pending',
    },
    paymentMethod: { type: String, required: true },
    stripePaymentIntentId: { type: String },
    couponCode: { type: String },
    paidAt: { type: Date },
    deliveredAt: { type: Date },
    trackingNumber: { type: String },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });

// Validate status transition
orderSchema.methods.canTransitionTo = function (newStatus) {
  const allowed = ORDER_STATUS_TRANSITIONS[this.orderStatus];
  return allowed && allowed.includes(newStatus);
};

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUS_TRANSITIONS = ORDER_STATUS_TRANSITIONS;
