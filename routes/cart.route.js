const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const auth = require('../middlewares/auth.middleware');

// إضافة منتج (POST)
router.post('/add', auth, cartController.addToCart);

// عرض السلة (GET) - دي اللي لسه ضايفينها
router.get('/', auth, cartController.getCart);

router.delete('/:product_id', auth, cartController.removeFromCart);
module.exports = router;