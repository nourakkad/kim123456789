const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Public routes
router.get('/', getProducts);
router.get('/categories/list', getCategories);
router.get('/:id', getProduct);

// Protected routes (admin only)
router.post('/', protect, uploadSingle('image'), createProduct);
router.put('/:id', protect, uploadSingle('image'), updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;

