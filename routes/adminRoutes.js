const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/auth');
const User = require('../models/User');
const Product = require('../models/Product');
const Gallery = require('../models/Gallery');
const Settings = require('../models/Settings');
const Contact = require('../models/Contact');
const Agent = require('../models/Agent');

// Admin login page (public)
router.get('/login', (req, res) => {
  // If already logged in, redirect to dashboard
  if (req.cookies.token) {
    return res.redirect('/admin/dashboard');
  }
  res.render('admin/login', { 
    title: 'Admin Login',
    layout: false 
  });
});

// All routes below require authentication
router.use(protectAdmin);

// Dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const productCount = await Product.countDocuments();
    const galleryCount = await Gallery.countDocuments();
    const featuredProducts = await Product.countDocuments({ featured: true });
    const featuredGallery = await Gallery.countDocuments({ featured: true });

    res.render('admin/dashboard', { 
      title: 'Admin Dashboard',
      stats: {
        products: productCount,
        gallery: galleryCount,
        featuredProducts,
        featuredGallery
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading dashboard'
    });
  }
});

// Products management page
router.get('/products', async (req, res) => {
  try {
    res.render('admin/products', { 
      title: 'Manage Products'
    });
  } catch (error) {
    console.error('Products page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading products page'
    });
  }
});

// Gallery management page
router.get('/gallery', async (req, res) => {
  try {
    res.render('admin/gallery', { 
      title: 'Manage Gallery'
    });
  } catch (error) {
    console.error('Gallery page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading gallery page'
    });
  }
});

// Services management page
router.get('/services', async (req, res) => {
  try {
    res.render('admin/services', {
      title: 'Manage Services'
    });
  } catch (error) {
    console.error('Services page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading services page'
    });
  }
});

// Agents management page
router.get('/agents', async (req, res) => {
  try {
    res.render('admin/agents', { 
      title: 'Manage Agents'
    });
  } catch (error) {
    console.error('Agents page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading agents page'
    });
  }
});

// Customers management page
router.get('/customers', async (req, res) => {
  try {
    res.render('admin/customers', {
      title: 'Manage Customers'
    });
  } catch (error) {
    console.error('Customers page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading customers page'
    });
  }
});

// Settings page
router.get('/settings', async (req, res) => {
  try {
    const settings = await Settings.getSettings();
    res.render('admin/settings', { 
      title: 'Site Settings',
      settings
    });
  } catch (error) {
    console.error('Settings page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading settings page'
    });
  }
});

// Admin Pro page - only for adminPro role, can update admin/adminPro passwords
router.get('/adminpro', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'adminPro') {
      return res.status(403).render('pages/error', {
        title: 'Forbidden',
        message: 'You are not authorized to access this page.'
      });
    }

    res.render('admin/adminpro', {
      title: 'Admin Pro',
      message: null,
      error: null
    });
  } catch (error) {
    console.error('Admin Pro page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading Admin Pro page'
    });
  }
});

// Handle Admin Pro password updates
router.post('/adminpro/passwords', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'adminPro') {
      return res.status(403).render('pages/error', {
        title: 'Forbidden',
        message: 'You are not authorized to perform this action.'
      });
    }

    const { adminNewPassword, adminProNewPassword } = req.body || {};
    let messageParts = [];

    // Update primary admin password (first active admin user)
    if (adminNewPassword && adminNewPassword.trim().length >= 6) {
      const adminUser = await User.findOne({ role: 'admin', isActive: true }).select('+password');
      if (adminUser) {
        adminUser.password = adminNewPassword.trim();
        await adminUser.save();
        messageParts.push('Admin password updated');
      } else {
        messageParts.push('No active admin user found to update');
      }
    }

    // Update current adminPro password
    if (adminProNewPassword && adminProNewPassword.trim().length >= 6) {
      const adminProUser = await User.findById(req.user._id).select('+password');
      if (adminProUser) {
        adminProUser.password = adminProNewPassword.trim();
        await adminProUser.save();
        messageParts.push('Admin Pro password updated');
      }
    }

    const message = messageParts.length ? messageParts.join('. ') : 'No changes made';

    res.render('admin/adminpro', {
      title: 'Admin Pro',
      message,
      error: null
    });
  } catch (error) {
    console.error('Admin Pro password update error:', error);
    res.status(500).render('admin/adminpro', {
      title: 'Admin Pro',
      message: null,
      error: 'Failed to update passwords. Please try again.'
    });
  }
});

// Categories management page
router.get('/categories', async (req, res) => {
  try {
    res.render('admin/categories', { 
      title: 'Manage Categories'
    });
  } catch (error) {
    console.error('Categories page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading categories page'
    });
  }
});

// Orders management page
router.get('/orders', async (req, res) => {
  try {
    res.render('admin/orders', { 
      title: 'Manage Orders'
    });
  } catch (error) {
    console.error('Orders page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading orders page'
    });
  }
});

// Contacts management page
router.get('/contacts', async (req, res) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = 20;
    const skip = (page - 1) * limit;

    const { q, status, from, to } = req.query;
    const query = {};
    if (q && q.trim()) {
      const rx = new RegExp(q.trim(), 'i');
      query.$or = [
        { name: rx },
        { email: rx },
        { phone: rx },
        { subject: rx },
        { message: rx }
      ];
    }
    const validStatuses = ['new', 'read', 'replied', 'archived'];
    if (status && validStatuses.includes(status)) {
      query.status = status;
    }
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23,59,59,999);
        query.createdAt.$lte = toDate;
      }
    }

    const total = await Contact.countDocuments(query);
    const contacts = await Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.render('admin/contacts', { 
      title: 'Manage Contacts',
      contacts,
      pagination: {
        page,
        totalPages: Math.ceil(total / limit),
        total
      },
      filters: { q: q || '', status: status || '', from: from || '', to: to || '' }
    });
  } catch (error) {
    console.error('Contacts page error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Error loading contacts'
    });
  }
});

// Update contact status
router.post('/contacts/:id/status', async (req, res) => {
  try {
    const { status } = req.body || {};
    const valid = ['new', 'read', 'replied', 'archived'];
    if (!valid.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    await Contact.findByIdAndUpdate(req.params.id, { status });
    res.redirect('/admin/contacts');
  } catch (error) {
    console.error('Update contact status error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Failed to update contact status'
    });
  }
});

// Export contacts as CSV (applies same filters)
router.get('/contacts/export', async (req, res) => {
  try {
    const { q, status, from, to } = req.query;
    const query = {};
    if (q && q.trim()) {
      const rx = new RegExp(q.trim(), 'i');
      query.$or = [
        { name: rx },
        { email: rx },
        { phone: rx },
        { subject: rx },
        { message: rx }
      ];
    }
    const validStatuses = ['new', 'read', 'replied', 'archived'];
    if (status && validStatuses.includes(status)) {
      query.status = status;
    }
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) {
        const toDate = new Date(to);
        toDate.setHours(23,59,59,999);
        query.createdAt.$lte = toDate;
      }
    }

    const rows = await Contact.find(query).sort({ createdAt: -1 }).lean();
    const header = ['createdAt','name','email','phone','subject','message','source','page','status'];
    const escapeCSV = (v) => {
      if (v === null || v === undefined) return '';
      const s = String(v).replace(/"/g, '""');
      return `"${s}"`;
    };
    let csv = header.join(',') + '\n';
    rows.forEach(r => {
      csv += [
        new Date(r.createdAt).toISOString(),
        escapeCSV(r.name),
        escapeCSV(r.email),
        escapeCSV(r.phone || ''),
        escapeCSV(r.subject || ''),
        escapeCSV(r.message || ''),
        escapeCSV(r.source || ''),
        escapeCSV(r.page || ''),
        r.status
      ].join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="contacts.csv"');
    res.send(csv);
  } catch (error) {
    console.error('Export contacts error:', error);
    res.status(500).render('pages/error', {
      title: 'Error',
      message: 'Failed to export contacts'
    });
  }
});

module.exports = router;

