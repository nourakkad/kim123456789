const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  addToWishlist,
  removeFromWishlist,
  getWishlist
} = require('../controllers/customerController');
const { protectCustomer } = require('../middleware/auth');

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.post('/logout', protectCustomer, logout);
router.get('/profile', protectCustomer, getProfile);
router.put('/profile', protectCustomer, updateProfile);

// Address management
router.post('/addresses', protectCustomer, addAddress);
router.put('/addresses/:addressId', protectCustomer, updateAddress);
router.delete('/addresses/:addressId', protectCustomer, deleteAddress);

// Wishlist
router.get('/wishlist', protectCustomer, getWishlist);
router.post('/wishlist/:productId', protectCustomer, addToWishlist);
router.delete('/wishlist/:productId', protectCustomer, removeFromWishlist);

module.exports = router;

