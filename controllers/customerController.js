const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const Customer = require('../models/Customer');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id, type: 'customer' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Generate a 6-digit verification code
const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send verification email to customer
const sendVerificationEmail = async (customer) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn('SMTP not configured; skipping customer verification email');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const fromEmail = process.env.SMTP_FROM || 'info@kma-sy.com';

  const subject = 'Verify your email address';
  const text = [
    `Hello ${customer.firstName || ''},`,
    '',
    'Thank you for creating an account.',
    `Your email verification code is: ${customer.verificationCode}`,
    '',
    'This code is valid for 1 hour.',
    '',
    'If you did not create this account, you can ignore this email.'
  ].join('\n');

  await transporter.sendMail({
    from: fromEmail,
    to: customer.email,
    subject,
    text
  });
};

// @desc    Register new customer
// @route   POST /api/customers/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    // Check if customer exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Create customer baseline
    const customer = await Customer.create({
      firstName,
      lastName,
      email,
      password,
      phone
    });

    // Generate verification code valid for 1 hour
    customer.verificationCode = generateVerificationCode();
    customer.verificationExpires = new Date(Date.now() + 60 * 60 * 1000);
    await customer.save();

    // Fire and forget email (errors are logged but don't block registration)
    try {
      await sendVerificationEmail(customer);
    } catch (mailErr) {
      console.warn('Customer verification email failed:', mailErr.message);
    }

    // Create token
    const token = generateToken(customer._id);

    // Set cookie
    res.cookie('customerToken', token, {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please check your email for a verification code.',
      token,
      customer: {
        id: customer._id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during registration',
      error: error.message
    });
  }
};

// @desc    Verify customer email with code
// @route   POST /api/customers/verify-email
// @access  Public
exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body || {};

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Email and verification code are required'
      });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase() });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Account not found'
      });
    }

    if (customer.emailVerified) {
      return res.status(200).json({
        success: true,
        message: 'Email already verified'
      });
    }

    if (!customer.verificationCode || !customer.verificationExpires) {
      return res.status(400).json({
        success: false,
        message: 'No verification code found. Please request a new one.'
      });
    }

    if (customer.verificationExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.'
      });
    }

    if (customer.verificationCode !== code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code'
      });
    }

    customer.emailVerified = true;
    customer.verificationCode = undefined;
    customer.verificationExpires = undefined;
    await customer.save();

    // Auto-login: generate token and set cookie
    const token = generateToken(customer._id);
    res.cookie('customerToken', token, {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully',
      token
    });
  } catch (error) {
    console.error('Email verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error verifying email',
      error: error.message
    });
  }
};

// ============ ADMIN FUNCTIONS ============

// @desc    Get all customers (Admin)
// @route   GET /api/customers/admin/list
// @access  Private (Admin/AdminPro)
exports.getAllCustomersAdmin = async (req, res) => {
  try {
    const customers = await Customer.find({})
      .sort({ createdAt: -1 })
      .select('firstName lastName email phone emailVerified isActive createdAt lastLogin');

    return res.status(200).json({
      success: true,
      count: customers.length,
      data: customers
    });
  } catch (error) {
    console.error('Get customers (admin) error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error fetching customers',
      error: error.message
    });
  }
};

// @desc    Delete customer (Admin)
// @route   DELETE /api/customers/admin/:id
// @access  Private (Admin/AdminPro)
exports.deleteCustomerAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await Customer.findById(id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    await Customer.deleteOne({ _id: id });

    return res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Delete customer (admin) error:', error);
    return res.status(500).json({
      success: false,
      message: 'Error deleting customer',
      error: error.message
    });
  }
};

// @desc    Login customer
// @route   POST /api/customers/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check for customer
    const customer = await Customer.findOne({ email }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if customer is active
    if (!customer.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive'
      });
    }

    // Block login until email is verified
    if (!customer.emailVerified) {
      return res.status(401).json({
        success: false,
        message: 'Please verify your email before logging in.'
      });
    }

    // Check password
    const isMatch = await customer.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Update last login
    customer.lastLogin = Date.now();
    await customer.save();

    // Create token
    const token = generateToken(customer._id);

    // Set cookie
    res.cookie('customerToken', token, {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production'
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      customer: {
        id: customer._id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error during login',
      error: error.message
    });
  }
};

// @desc    Logout customer
// @route   POST /api/customers/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    res.cookie('customerToken', 'none', {
      expires: new Date(Date.now() + 1000),
      httpOnly: true
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error during logout'
    });
  }
};

// @desc    Get customer profile
// @route   GET /api/customers/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching profile'
    });
  }
};

// @desc    Update customer profile
// @route   PUT /api/customers/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;

    const customer = await Customer.findById(req.customer.id);

    if (firstName) customer.firstName = firstName;
    if (lastName) customer.lastName = lastName;
    if (phone) customer.phone = phone;

    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: customer
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile'
    });
  }
};

// @desc    Add address
// @route   POST /api/customers/addresses
// @access  Private
exports.addAddress = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);

    // If this is the first address or marked as default, set all others to false
    if (req.body.isDefault || customer.addresses.length === 0) {
      customer.addresses.forEach(addr => addr.isDefault = false);
      req.body.isDefault = true;
    }

    customer.addresses.push(req.body);
    await customer.save();

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: customer.addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding address'
    });
  }
};

// @desc    Update address
// @route   PUT /api/customers/addresses/:addressId
// @access  Private
exports.updateAddress = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);
    const address = customer.addresses.id(req.params.addressId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // If setting as default, unset all others
    if (req.body.isDefault) {
      customer.addresses.forEach(addr => addr.isDefault = false);
    }

    Object.assign(address, req.body);
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: customer.addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating address'
    });
  }
};

// @desc    Delete address
// @route   DELETE /api/customers/addresses/:addressId
// @access  Private
exports.deleteAddress = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);
    customer.addresses.id(req.params.addressId).remove();
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
      data: customer.addresses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting address'
    });
  }
};

// @desc    Add to wishlist
// @route   POST /api/customers/wishlist/:productId
// @access  Private
exports.addToWishlist = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);

    if (!customer.wishlist.includes(req.params.productId)) {
      customer.wishlist.push(req.params.productId);
      await customer.save();
    }

    res.status(200).json({
      success: true,
      message: 'Added to wishlist',
      data: customer.wishlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error adding to wishlist'
    });
  }
};

// @desc    Remove from wishlist
// @route   DELETE /api/customers/wishlist/:productId
// @access  Private
exports.removeFromWishlist = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id);
    customer.wishlist = customer.wishlist.filter(
      id => id.toString() !== req.params.productId
    );
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Removed from wishlist',
      data: customer.wishlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error removing from wishlist'
    });
  }
};

// @desc    Get wishlist
// @route   GET /api/customers/wishlist
// @access  Private
exports.getWishlist = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer.id).populate('wishlist');

    res.status(200).json({
      success: true,
      data: customer.wishlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching wishlist'
    });
  }
};

