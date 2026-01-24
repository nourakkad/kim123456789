const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  // Site Information
  siteName: {
    type: String,
    default: 'EcommerceKam',
    trim: true
  },
  siteDescription: {
    type: String,
    default: 'Your trusted online store',
    trim: true
  },
  // Arabic versions of site info
  siteNameAr: {
    type: String,
    trim: true
  },
  siteDescriptionAr: {
    type: String,
    trim: true
  },
  siteKeywords: {
    type: String,
    default: 'ecommerce, shop, online store',
    trim: true
  },
  siteKeywordsAr: {
    type: String,
    trim: true
  },
  logo: {
    type: String,
    default: '/uploads/logo.png'
  },
  favicon: {
    type: String,
    default: '/uploads/favicon.ico'
  },
  
  // Contact Information
  email: {
    type: String,
    default: 'contact@ecommercekam.com'
  },
  phone: {
    type: String,
    default: '+1234567890'
  },
  // Optional second line (e.g., landline or hotline)
  lineNumber: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    default: '123 Main Street, City, Country'
  },
  addressAr: {
    type: String,
    trim: true
  },
  
  // Social Media
  facebook: String,
  twitter: String,
  instagram: String,
  linkedin: String,
  youtube: String,
  
  // Business Hours
  businessHours: {
    type: String,
    default: 'Mon-Fri: 9:00 AM - 6:00 PM'
  },
  businessHoursAr: {
    type: String,
    trim: true
  },
  
  // SEO Settings
  metaTitle: String,
  metaDescription: String,

  // Homepage Hero
  heroImageUrl: {
    type: String,
    default: ''
  },
  heroHeading: {
    type: String,
    default: ''
  },
  heroSubheading: {
    type: String,
    default: ''
  },
  heroHeadingAr: {
    type: String,
    trim: true
  },
  heroSubheadingAr: {
    type: String,
    trim: true
  },
  
  // Features
  enableGallery: {
    type: Boolean,
    default: true
  },
  enableProducts: {
    type: Boolean,
    default: true
  },
  enableContact: {
    type: Boolean,
    default: true
  },
  
  // Maintenance Mode
  maintenanceMode: {
    type: Boolean,
    default: false
  },
  maintenanceMessage: {
    type: String,
    default: 'Site is under maintenance. Please check back later.'
  },
  maintenanceMessageAr: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);

