const express = require('express');
const router = express.Router();
const { createCheckoutSession } = require('../controllers/paymentController');
const { protectCustomer } = require('../middleware/auth');

// Create Stripe Checkout session for an order
router.post('/create-checkout-session', protectCustomer, createCheckoutSession);

module.exports = router;


