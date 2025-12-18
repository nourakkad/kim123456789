const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id, type: 'customer' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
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

    // Create customer
    const customer = await Customer.create({
      firstName,
      lastName,
      email,
      password,
      phone
    });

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
      message: 'Registration successful',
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

