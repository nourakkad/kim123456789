const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  getProductImage,
  getProductPdf,
  exportProductsCsv,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
} = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { uploadImagesAndPdf } = require('../middleware/upload');

// Public routes
router.get('/', getProducts);
router.get('/categories/list', getCategories);
router.get('/export/csv', protect, exportProductsCsv);
router.get('/:id/image/:index', getProductImage);
router.get('/:id/pdf', getProductPdf);
router.get('/:id', getProduct);

// Protected routes (admin only)
router.post('/', protect, uploadImagesAndPdf(3), createProduct);
router.put('/:id', protect, uploadImagesAndPdf(3), updateProduct);
router.delete('/:id', protect, deleteProduct);

module.exports = router;

