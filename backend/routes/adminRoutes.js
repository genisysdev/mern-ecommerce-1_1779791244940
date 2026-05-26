const express = require('express');
const router = express.Router();
const { getAllOrders } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const User = require('../models/User');
const asyncHandler = require('express-async-handler');

router.use(protect, adminOnly);

router.get('/orders', getAllOrders);

// Get all users
router.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password -refreshToken').sort({ createdAt: -1 });
  res.json(users);
}));

// Toggle user active status
router.put('/users/:id/status', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ _id: user._id, isActive: user.isActive });
}));

// Dashboard stats
router.get('/stats', asyncHandler(async (req, res) => {
  const Order = require('../models/Order');
  const Product = require('../models/Product');

  const [totalOrders, totalUsers, totalProducts, revenueAgg] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  res.json({
    totalOrders,
    totalUsers,
    totalProducts,
    totalRevenue: revenueAgg[0]?.total || 0,
  });
}));

module.exports = router;
