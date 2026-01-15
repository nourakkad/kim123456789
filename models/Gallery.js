const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Gallery title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  // Arabic fields
  titleAr: {
    type: String,
    trim: true,
    maxlength: [200, 'Title (Arabic) cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  descriptionAr: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description (Arabic) cannot exceed 1000 characters']
  },
  imageUrl: {
    type: String,
    required: [true, 'Image URL is required']
  },
  category: {
    type: String,
    trim: true,
    default: 'General'
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  order: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Sort by order and creation date
gallerySchema.index({ order: 1, createdAt: -1 });

module.exports = mongoose.model('Gallery', gallerySchema);

