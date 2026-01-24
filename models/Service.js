const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true,
    maxlength: [200, 'Service name cannot exceed 200 characters']
  },
  // Arabic display name
  nameAr: {
    type: String,
    trim: true,
    maxlength: [200, 'Service Arabic name cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  descriptionAr: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description (Arabic) cannot exceed 2000 characters']
  },
  // Optional parent service (for sub-services)
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    default: null
  },
  order: {
    type: Number,
    default: 0,
    min: [0, 'Order cannot be negative']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);



