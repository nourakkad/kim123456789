const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200 },
    phone: { type: String, trim: true, maxlength: 50 },
    subject: { type: String, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    source: { type: String, default: 'home', trim: true }, // e.g., home, contact
    page: { type: String, trim: true }, // referer path
    userAgent: { type: String, trim: true },
    status: { type: String, enum: ['new', 'read', 'replied', 'archived'], default: 'new' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Contact', ContactSchema);


