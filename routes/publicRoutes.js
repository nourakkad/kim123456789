const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Gallery = require('../models/Gallery');
const Settings = require('../models/Settings');
const { customerOptional, protectCustomerView } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const { check, validationResult } = require('express-validator');
const contactController = require('../controllers/contactController');

// Middleware to load settings for all public pages
router.use(async (req, res, next) => {
  try {
    const settings = await Settings.getSettings();
    res.locals.settings = settings;
    next();
  } catch (error) {
    console.error('Error loading settings:', error);
    res.locals.settings = {};
    next();
  }
});

// Middleware to optionally load customer
router.use(customerOptional);

// Home page
router.get('/', async (req, res) => {
  try {
    const featuredProducts = await Product.find({ featured: true, isActive: true })
      .limit(6)
      .sort({ createdAt: -1 });
    
    const featuredGallery = await Gallery.find({ featured: true, isActive: true })
      .limit(6)
      .sort({ order: 1, createdAt: -1 });

    const certificates = await Gallery.find({ isActive: true, category: { $in: ['Certificates', 'Certificate'] } })
      .limit(10)
      .sort({ order: 1, createdAt: -1 });

    res.render('pages/home', { 
      title: 'Home',
      featuredProducts,
      featuredGallery,
      certificates
    });
  } catch (error) {
    console.error('Home page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading home page'
    });
  }
});

// About page
router.get('/about', (req, res) => {
  res.render('pages/about', { 
    title: 'About Us'
  });
});

// Agents page
router.get('/agents', (req, res) => {
  res.render('pages/agents', {
    title: 'Agents'
  });
});

// Services page
router.get('/services', (req, res) => {
  res.render('pages/services', {
    title: 'Services'
  });
});

// Products page
router.get('/products', async (req, res) => {
  try {
    const { category, search, page = 1 } = req.query;
    const limit = 12;
    
    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const categories = await Product.distinct('category');

    res.render('pages/products', { 
      title: 'Products',
      products,
      categories,
      currentCategory: category || '',
      searchQuery: search || '',
      pagination: {
        page: parseInt(page),
        totalPages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Products page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading products'
    });
  }
});

// Product detail page
router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || !product.isActive) {
      return res.status(404).render('pages/404', {
        title: 'Product Not Found'
      });
    }

    // Get related products (same category)
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    })
    .limit(4)
    .sort({ createdAt: -1 });

    res.render('pages/product-detail', { 
      title: product.name,
      product,
      relatedProducts
    });
  } catch (error) {
    console.error('Product detail error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading product details'
    });
  }
});

// Gallery page
router.get('/gallery', async (req, res) => {
  try {
    const { category, page = 1 } = req.query;
    const limit = 12;
    
    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    const skip = (page - 1) * limit;
    const total = await Gallery.countDocuments(query);
    const galleryItems = await Gallery.find(query)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const categories = await Gallery.distinct('category');

    res.render('pages/gallery', { 
      title: 'Gallery',
      galleryItems,
      categories,
      currentCategory: category || '',
      pagination: {
        page: parseInt(page),
        totalPages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Gallery page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading gallery'
    });
  }
});

// Contact page
router.get('/contact', (req, res) => {
  res.render('pages/contact', { 
    title: 'Contact Us',
    sent: String(req.query.sent || '') === '1'
  });
});

// Contact submission
const contactLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 20, // limit each IP to 20 requests per window
  standardHeaders: true,
  legacyHeaders: false
});

router.post(
  '/contact',
  contactLimiter,
  [
    check('name').trim().isLength({ min: 2, max: 120 }).withMessage('Invalid name'),
    check('email').isEmail().withMessage('Invalid email').normalizeEmail(),
    check('message').trim().isLength({ min: 10, max: 5000 }).withMessage('Invalid message'),
    check('subject').optional().trim().isLength({ max: 200 }).withMessage('Subject too long'),
    check('phone').optional().trim().isLength({ max: 50 }).withMessage('Phone too long')
  ],
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('pages/error', {
        title: 'Invalid submission',
        message: 'Please check your inputs and try again.'
      });
    }
    next();
  },
  contactController.createContact
);

// Cart page
router.get('/cart', (req, res) => {
  res.render('pages/cart', { 
    title: 'Shopping Cart'
  });
});

// Login/Register page
router.get('/login', (req, res) => {
  res.render('pages/login', { 
    title: 'Login or Register'
  });
});

// Checkout page
router.get('/checkout', (req, res) => {
  res.render('pages/checkout', { 
    title: 'Checkout'
  });
});

// Account page (Protected)
router.get('/account', protectCustomerView, async (req, res) => {
  try {
    const Order = require('../models/Order');
    const recentOrders = await Order.find({ customer: req.customer._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('items.product');
    
    res.render('pages/account', { 
      title: 'My Account',
      recentOrders
    });
  } catch (error) {
    console.error('Account page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading account'
    });
  }
});

// Order history page (Protected)
router.get('/account/orders', protectCustomerView, async (req, res) => {
  try {
    const Order = require('../models/Order');
    const orders = await Order.find({ customer: req.customer._id })
      .sort({ createdAt: -1 })
      .populate('items.product');
    
    res.render('pages/orders', { 
      title: 'My Orders',
      orders
    });
  } catch (error) {
    console.error('Orders page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading orders'
    });
  }
});

// Wishlist page (Protected)
router.get('/wishlist', protectCustomerView, async (req, res) => {
  try {
    const customer = await require('../models/Customer').findById(req.customer._id).populate('wishlist');
    
    res.render('pages/wishlist', { 
      title: 'My Wishlist',
      wishlist: customer.wishlist
    });
  } catch (error) {
    console.error('Wishlist page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading wishlist'
    });
  }
});

// Ecotec-style landing (rewritten content)
router.get('/ecotec', (req, res) => {
  res.render('pages/ecotec', {
    title: 'Integrated Energy Station Solutions'
  });
});

// Logout route
router.get('/logout', (req, res) => {
  res.clearCookie('customerToken');
  res.redirect('/');
});

module.exports = router;

