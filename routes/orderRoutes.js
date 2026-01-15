const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
  exportOrdersCsv
} = require('../controllers/orderController');
const { protectCustomer, protect } = require('../middleware/auth');

// Customer routes
router.post('/', protectCustomer, createOrder);
router.get('/my-orders', protectCustomer, getMyOrders);
router.get('/:id', protectCustomer, getOrder);
router.put('/:id/cancel', protectCustomer, cancelOrder);

// Admin routes
router.get('/admin/all', protect, getAllOrders);
router.get('/admin/stats', protect, getOrderStats);
router.get('/admin/export/csv', protect, exportOrdersCsv);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;

