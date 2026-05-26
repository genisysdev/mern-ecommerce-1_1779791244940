const express = require('express');
const router = express.Router();
const { applyCoupon, createCoupon, getCoupons, deactivateCoupon } = require('../controllers/couponController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/apply', applyCoupon);
router.get('/', protect, adminOnly, getCoupons);
router.post('/', protect, adminOnly, createCoupon);
router.put('/:id/deactivate', protect, adminOnly, deactivateCoupon);

module.exports = router;
