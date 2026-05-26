const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const logger = require('../utils/logger');

// Helper: recalculate cart prices from DB
const syncCartPrices = async (cart) => {
  for (const item of cart.items) {
    const product = await Product.findById(item.product).select('price countInStock isActive');
    if (!product || !product.isActive) {
      cart.items = cart.items.filter((i) => i.product.toString() !== item.product.toString());
    } else {
      item.price = product.price; // always sync price from DB
      if (item.quantity > product.countInStock) item.quantity = product.countInStock;
    }
  }
  return cart;
};

// @desc  Get cart
// @route GET /api/cart
const getCart = asyncHandler(async (req, res) => {
  const query = req.user ? { user: req.user._id } : { sessionId: req.headers['x-session-id'] };
  let cart = await Cart.findOne(query).populate('items.product', 'name images price countInStock');
  if (!cart) return res.json({ items: [], discountAmount: 0, couponCode: null });
  res.json(cart);
});

// @desc  Add item to cart
// @route POST /api/cart
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId).select('price countInStock isActive');
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.countInStock < quantity) {
    res.status(400);
    throw new Error(`Only ${product.countInStock} units available`);
  }

  const query = req.user ? { user: req.user._id } : { sessionId: req.headers['x-session-id'] };
  let cart = await Cart.findOne(query);

  if (!cart) {
    cart = new Cart({ ...query, items: [] });
  }

  const existingItem = cart.items.find((i) => i.product.toString() === productId);
  if (existingItem) {
    existingItem.quantity = Math.min(existingItem.quantity + quantity, product.countInStock);
    existingItem.price = product.price;
  } else {
    cart.items.push({ product: productId, quantity, price: product.price });
  }

  await cart.save();
  res.json(cart);
});

// @desc  Update item quantity
// @route PUT /api/cart/:productId
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const query = req.user ? { user: req.user._id } : { sessionId: req.headers['x-session-id'] };
  const cart = await Cart.findOne(query);

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.find((i) => i.product.toString() === req.params.productId);
  if (!item) {
    res.status(404);
    throw new Error('Item not in cart');
  }

  const product = await Product.findById(req.params.productId).select('countInStock');
  if (quantity > product.countInStock) {
    res.status(400);
    throw new Error(`Only ${product.countInStock} units available`);
  }

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  res.json(cart);
});

// @desc  Remove item from cart
// @route DELETE /api/cart/:productId
const removeFromCart = asyncHandler(async (req, res) => {
  const query = req.user ? { user: req.user._id } : { sessionId: req.headers['x-session-id'] };
  const cart = await Cart.findOne(query);
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json(cart);
});

// @desc  Merge guest cart into user cart on login
// @route POST /api/cart/merge
const mergeCart = asyncHandler(async (req, res) => {
  const { sessionId } = req.body;
  if (!sessionId) return res.json({ message: 'No guest cart to merge' });

  const guestCart = await Cart.findOne({ sessionId });
  if (!guestCart || guestCart.items.length === 0) {
    return res.json({ message: 'Guest cart is empty' });
  }

  let userCart = await Cart.findOne({ user: req.user._id });
  if (!userCart) {
    // Assign guest cart to user
    guestCart.user = req.user._id;
    guestCart.sessionId = undefined;
    await guestCart.save();
    return res.json(guestCart);
  }

  // Merge: add guest items into user cart, deduplicating by productId
  for (const guestItem of guestCart.items) {
    const product = await Product.findById(guestItem.product).select('price countInStock isActive');
    if (!product || !product.isActive) continue;

    const existing = userCart.items.find(
      (i) => i.product.toString() === guestItem.product.toString()
    );
    if (existing) {
      existing.quantity = Math.min(existing.quantity + guestItem.quantity, product.countInStock);
      existing.price = product.price;
    } else {
      userCart.items.push({
        product: guestItem.product,
        quantity: Math.min(guestItem.quantity, product.countInStock),
        price: product.price,
      });
    }
  }

  await userCart.save();
  await Cart.deleteOne({ sessionId });

  logger.info({ userId: req.user._id }, 'Guest cart merged into user cart');
  res.json(userCart);
});

// @desc  Clear cart
// @route DELETE /api/cart
const clearCart = asyncHandler(async (req, res) => {
  const query = req.user ? { user: req.user._id } : { sessionId: req.headers['x-session-id'] };
  await Cart.findOneAndDelete(query);
  res.json({ message: 'Cart cleared' });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, mergeCart, clearCart };
