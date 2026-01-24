const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Agent name is required'],
      trim: true,
      maxlength: [150, 'Agent name cannot exceed 150 characters']
    },
    role: {
      type: String,
      trim: true,
      maxlength: [150, 'Role cannot exceed 150 characters']
    },
    tag: {
      type: String,
      trim: true,
      maxlength: [150, 'Tag cannot exceed 150 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters']
    },
    email: {
      type: String,
      trim: true,
      maxlength: [200, 'Email cannot exceed 200 characters']
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [100, 'Phone cannot exceed 100 characters']
    },
    // Optional logo image URL (stored in /uploads)
    logo: {
      type: String,
      trim: true
    },
    type: {
      type: String,
      enum: ['regional', 'service', 'opportunity', 'other'],
      default: 'regional'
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
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Agent', agentSchema);


