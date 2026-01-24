const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Gallery = require('../models/Gallery');
const Settings = require('../models/Settings');
const Agent = require('../models/Agent');
const Service = require('../models/Service');
const Category = require('../models/Category');
const locales = require('../locales');
const { customerOptional, protectCustomerView } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');
const { check, validationResult } = require('express-validator');
const contactController = require('../controllers/contactController');
const paymentController = require('../controllers/paymentController');

// Middleware to load settings and language + translations for all public pages
router.use(async (req, res, next) => {
  try {
    const settings = await Settings.getSettings();
    res.locals.settings = settings;

    // Determine language: ?lang= overrides cookie, fallback to settings.defaultLanguage or 'en'
    const supported =
      (settings.languages && settings.languages.length
        ? settings.languages
        : ['en', 'ar']
      ).map((l) => String(l).toLowerCase());

    let lang = (req.query.lang || req.cookies?.lang || '').toString().toLowerCase();
    if (!supported.includes(lang)) {
      lang = String(settings.defaultLanguage || 'en').toLowerCase();
    }

    // Store language and translation helper
    res.locals.lang = lang;
    const localeKey = lang === 'ar' ? 'ar' : 'en';
    res.locals.t = locales[localeKey] || locales.en;

    // Load active categories for navbar (with subcategories)
    try {
      const rawCategories = await Category.find({ isActive: true })
        .sort({ order: 1, name: 1 })
        .lean();

      const catParents = rawCategories.filter((c) => !c.parent);
      const catChildrenByParent = {};
      rawCategories.forEach((c) => {
        if (c.parent) {
          const key = String(c.parent);
          if (!catChildrenByParent[key]) catChildrenByParent[key] = [];
          catChildrenByParent[key].push(c);
        }
      });

      const navCategoriesTree = catParents.map((p) => ({
        ...p,
        children: catChildrenByParent[String(p._id)] || []
      }));

      res.locals.navCategoriesTree = navCategoriesTree;
    } catch (catErr) {
      console.error('Error loading navbar categories:', catErr);
      res.locals.navCategoriesTree = [];
    }

    // Load active services for navbar (with sub-services)
    try {
      const rawServices = await Service.find({ isActive: true })
        .sort({ order: 1, name: 1 })
        .lean();

      const svcParents = rawServices.filter((s) => !s.parent);
      const svcChildrenByParent = {};
      rawServices.forEach((s) => {
        if (s.parent) {
          const key = String(s.parent);
          if (!svcChildrenByParent[key]) svcChildrenByParent[key] = [];
          svcChildrenByParent[key].push(s);
        }
      });

      const navServicesTree = svcParents.map((p) => ({
        ...p,
        children: svcChildrenByParent[String(p._id)] || []
      }));

      res.locals.navServicesTree = navServicesTree;
    } catch (svcErr) {
      console.error('Error loading navbar services:', svcErr);
      res.locals.navServicesTree = [];
    }

    // Persist language in cookie (non-httpOnly so frontend could also read if ever needed)
    if (!req.cookies || req.cookies.lang !== lang) {
      res.cookie('lang', lang, {
        httpOnly: false,
        maxAge: 30 * 24 * 60 * 60 * 1000
      });
    }
  } catch (error) {
    console.error('Error loading settings or language:', error);
    res.locals.settings = res.locals.settings || {};
    res.locals.lang = 'en';
    res.locals.t = locales.en;
    res.locals.navCategoriesTree = res.locals.navCategoriesTree || [];
    res.locals.navServicesTree = res.locals.navServicesTree || [];
  }

  next();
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
router.get('/agents', async (req, res) => {
  try {
    const agents = await Agent.find({ isActive: true }).sort({ order: 1, createdAt: -1 });

    res.render('pages/agents', {
      title: 'Agents',
      agents
    });
  } catch (error) {
    console.error('Agents page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading agents'
    });
  }
});

// Services page (data-driven from Service model)
router.get('/services', async (req, res) => {
  try {
    const parentId = (req.query.parent || '').toString().trim();

    const services = await Service.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    const parents = services.filter((s) => !s.parent);
    const childrenByParent = {};
    services.forEach((s) => {
      if (s.parent) {
        const key = String(s.parent);
        if (!childrenByParent[key]) childrenByParent[key] = [];
        childrenByParent[key].push(s);
      }
    });

    if (parentId) {
      const selected = services.find((s) => String(s._id) === String(parentId));
      if (!selected || selected.parent) {
        // Invalid parent id or not a top-level service -> fallback to main view
        return res.redirect('/services');
      }

      const subServices = childrenByParent[String(selected._id)] || [];

      return res.render('pages/services', {
        title: 'Services',
        selectedService: selected,
        subServices,
        serviceTree: null
      });
    }

    const serviceTree = parents.map((p) => ({
      ...p,
      children: childrenByParent[String(p._id)] || []
    }));

    res.render('pages/services', {
      title: 'Services',
      serviceTree,
      selectedService: null,
      subServices: []
    });
  } catch (error) {
    console.error('Services page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading services'
    });
  }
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

    // Use the same category tree as navbar for filters
    const categoriesTree = res.locals.navCategoriesTree || [];

    res.render('pages/products', { 
      title: 'Products',
      products,
      categoriesTree,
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
    const product = await Product.findById(req.params.id).select('+imagesData +pdfData');

    if (!product || !product.isActive) {
      return res.status(404).render('pages/404', {
        title: 'Product Not Found'
      });
    }

    // Compute counts/flags without exposing raw buffers to the view
    const imageCount = Array.isArray(product.imagesData) ? product.imagesData.length : 0;
    const hasPdf = !!(product.pdfData && product.pdfData.data && product.pdfData.data.length);

    // Get related products (same category)
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
      isActive: true
    })
    .limit(4)
    .sort({ createdAt: -1 });

    // Remove heavy binary fields before rendering
    product.imagesData = undefined;
    product.pdfData = undefined;

    res.render('pages/product-detail', { 
      title: product.name,
      product,
      relatedProducts,
      imageCount,
      hasPdf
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
    // Allow shorter quick messages while still preventing empty spam
    check('message').trim().isLength({ min: 3, max: 5000 }).withMessage('Invalid message'),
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

// Email verification page
router.get('/verify', (req, res) => {
  res.render('pages/verify', {
    title: 'Verify Email',
    queryEmail: req.query.email || ''
  });
});

// Checkout page
router.get('/checkout', (req, res) => {
  res.render('pages/checkout', { 
    title: 'Checkout'
  });
});

// Stripe Checkout success/cancel
router.get('/checkout/success', paymentController.handleCheckoutSuccess);
router.get('/checkout/cancel', (req, res) => {
  res.redirect('/checkout');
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

