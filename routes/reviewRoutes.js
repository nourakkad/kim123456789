const express = require('express');
const router = express.Router();
const {
  createReview,
  getProductReviews,
  getMyReviews,
  updateReview,
  deleteReview,
  markHelpful,
  getAllReviews,
  approveReview,
  deleteReviewAdmin
} = require('../controllers/reviewController');
const { protectCustomer, protect } = require('../middleware/auth');

// Public routes
router.get('/product/:productId', getProductReviews);
router.put('/:id/helpful', markHelpful);

// Customer routes
router.post('/', protectCustomer, createReview);
router.get('/my-reviews', protectCustomer, getMyReviews);
router.put('/:id', protectCustomer, updateReview);
router.delete('/:id', protectCustomer, deleteReview);

// Admin routes
router.get('/admin/all', protect, getAllReviews);
router.put('/:id/approve', protect, approveReview);
router.delete('/admin/:id', protect, deleteReviewAdmin);

module.exports = router;

