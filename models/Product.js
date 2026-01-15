const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  // Arabic fields
  nameAr: {
    type: String,
    trim: true,
    maxlength: [200, 'Product name (Arabic) cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  descriptionAr: {
    type: String,
    maxlength: [2000, 'Description (Arabic) cannot exceed 2000 characters']
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountPercent: {
    type: Number,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%'],
    default: 0
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    trim: true
  },
  imageUrl: {
    type: String,
  },
  images: {
    type: [String],
    default: []
  },
  imagesData: {
    type: [{
      data: Buffer,
      contentType: String,
      size: Number
    }],
    select: false,
    default: []
  },
  pdfData: {
    type: {
      data: Buffer,
      contentType: String,
      size: Number,
      filename: String
    },
    select: false,
    default: null
  },
  imagesData: {
    type: [{
      data: Buffer,
      contentType: String,
      size: Number
    }],
    select: false,
    default: []
  },
  stock: {
    type: Number,
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  soldCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for search functionality
productSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Product', productSchema);

