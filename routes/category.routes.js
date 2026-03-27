const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');

// حالياً مفتوحة للكل عشان السيرفر يقوم وتجرب الـ POST
router.post('/', categoryController.createCategory);
router.get('/', categoryController.getAllCategories);

module.exports = router;