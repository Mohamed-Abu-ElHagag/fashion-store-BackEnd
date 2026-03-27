const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// 1. Route: POST /api/auth/register
router.post('/register', authController.register);

// 2. Route: POST /api/auth/login 
router.post('/login', authController.login);

module.exports = router;