const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const auth = require('../middlewares/auth.middleware');

// 1. إتمام الشراء (Checkout)
// POST -> http://localhost:3000/api/orders/checkout
router.post('/checkout', auth, orderController.createOrder);
router.get('/my-orders', auth, orderController.getUserOrders);
// Admin routes
router.get('/admin/all', auth, orderController.getAllOrders);
router.put('/admin/update/:id', auth, orderController.updateOrderStatus);
module.exports = router;