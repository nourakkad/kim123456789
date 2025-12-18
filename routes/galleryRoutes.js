const express = require('express');
const router = express.Router();
const {
  getGalleryItems,
  getGalleryItem,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  getCategories
} = require('../controllers/galleryController');
const { protect } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');

// Public routes
router.get('/', getGalleryItems);
router.get('/categories/list', getCategories);
router.get('/:id', getGalleryItem);

// Protected routes (admin only)
router.post('/', protect, uploadSingle('image'), createGalleryItem);
router.put('/:id', protect, uploadSingle('image'), updateGalleryItem);
router.delete('/:id', protect, deleteGalleryItem);

module.exports = router;

