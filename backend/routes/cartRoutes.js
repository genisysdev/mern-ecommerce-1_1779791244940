const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCartItem, removeFromCart, mergeCart, clearCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getCart);
router.post('/', addToCart);
router.put('/:productId', updateCartItem);
router.delete('/:productId', removeFromCart);
router.post('/merge', protect, mergeCart);
router.delete('/', clearCart);

module.exports = router;
