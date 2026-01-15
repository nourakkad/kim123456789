const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Customer = require('../models/Customer');

// Protect routes - verify JWT token (Admin)
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    // Check for token in Authorization header
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user || !req.user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'User not found or inactive'
        });
      }

      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or expired'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
};

// Protect admin routes (middleware for views)
exports.protectAdmin = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies
    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // Check if token exists
    if (!token) {
      return res.redirect('/admin/login');
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user || !req.user.isActive) {
        res.clearCookie('token');
        return res.redirect('/admin/login');
      }

      // Make user available in views
      res.locals.user = req.user;
      next();
    } catch (err) {
      res.clearCookie('token');
      return res.redirect('/admin/login');
    }
  } catch (error) {
    return res.status(500).render('pages/error', {
      title: 'Server Error',
      message: 'Authentication error occurred'
    });
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }
    next();
  };
};

// Protect customer routes - verify JWT token
exports.protectCustomer = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies
    if (req.cookies && req.cookies.customerToken) {
      token = req.cookies.customerToken;
    }
    // Check for token in Authorization header
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Make sure it's a customer token
      if (decoded.type !== 'customer') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token type'
        });
      }
      
      // Get customer from token
      req.customer = await Customer.findById(decoded.id).select('-password');
      
      if (!req.customer || !req.customer.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Customer not found or inactive'
        });
      }

      if (!req.customer.emailVerified) {
        return res.status(401).json({
          success: false,
          message: 'Please verify your email before accessing this resource.'
        });
      }

      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or expired'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication'
    });
  }
};

// Protect customer views (middleware for pages)
exports.protectCustomerView = async (req, res, next) => {
  try {
    let token;

    // Check for token in cookies
    if (req.cookies && req.cookies.customerToken) {
      token = req.cookies.customerToken;
    }

    // Check if token exists
    if (!token) {
      return res.redirect('/login');
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      if (decoded.type !== 'customer') {
        res.clearCookie('customerToken');
        return res.redirect('/login');
      }
      
      // Get customer from token
      req.customer = await Customer.findById(decoded.id).select('-password');
      
      if (!req.customer || !req.customer.isActive || !req.customer.emailVerified) {
        res.clearCookie('customerToken');
        return res.redirect('/login');
      }

      // Make customer available in views
      res.locals.customer = req.customer;
      next();
    } catch (err) {
      res.clearCookie('customerToken');
      return res.redirect('/login');
    }
  } catch (error) {
    return res.status(500).render('pages/error', {
      title: 'Server Error',
      message: 'Authentication error occurred'
    });
  }
};

// Optional customer authentication (doesn't block if not authenticated)
exports.customerOptional = async (req, res, next) => {
  try {
    let token;

    if (req.cookies && req.cookies.customerToken) {
      token = req.cookies.customerToken;
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.type === 'customer') {
          req.customer = await Customer.findById(decoded.id).select('-password');
          res.locals.customer = req.customer;
        }
      } catch (err) {
        // Token invalid, continue without customer
      }
    }

    next();
  } catch (error) {
    next();
  }
};

