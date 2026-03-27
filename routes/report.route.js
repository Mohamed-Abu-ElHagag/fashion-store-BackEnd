const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');
const auth = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/role.middleware');

// GET http://localhost:3000/api/reports/sales-summary
router.get('/sales-summary', auth, isAdmin, reportController.getSalesReport);

module.exports = router;