const Gallery = require('../models/Gallery');
const { deleteFile } = require('../middleware/upload');
const path = require('path');

// @desc    Get all gallery items
// @route   GET /api/gallery
// @access  Public
exports.getGalleryItems = async (req, res) => {
  try {
    const { category, featured, page = 1, limit = 12 } = req.query;
    
    let query = { isActive: true };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by featured
    if (featured === 'true') {
      query.featured = true;
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Gallery.countDocuments(query);

    const galleryItems = await Gallery.find(query)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: galleryItems.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: galleryItems
    });
  } catch (error) {
    console.error('Error fetching gallery items:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching gallery items',
      error: error.message
    });
  }
};

// @desc    Get single gallery item
// @route   GET /api/gallery/:id
// @access  Public
exports.getGalleryItem = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: galleryItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching gallery item',
      error: error.message
    });
  }
};

// @desc    Create new gallery item
// @route   POST /api/gallery
// @access  Private
exports.createGalleryItem = async (req, res) => {
  try {
    const { title, description, category, order, featured } = req.body;

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Gallery image is required'
      });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const galleryItem = await Gallery.create({
      title,
      description,
      category: category || 'General',
      imageUrl,
      order: order || 0,
      featured: featured === 'true' || featured === true
    });

    res.status(201).json({
      success: true,
      message: 'Gallery item created successfully',
      data: galleryItem
    });
  } catch (error) {
    // Delete uploaded file if creation fails
    if (req.file) {
      deleteFile(req.file.filename);
    }

    console.error('Error creating gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating gallery item',
      error: error.message
    });
  }
};

// @desc    Update gallery item
// @route   PUT /api/gallery/:id
// @access  Private
exports.updateGalleryItem = async (req, res) => {
  try {
    let galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    const { title, description, category, order, featured, isActive } = req.body;

    // Update fields
    if (title) galleryItem.title = title;
    if (description !== undefined) galleryItem.description = description;
    if (category) galleryItem.category = category;
    if (order !== undefined) galleryItem.order = order;
    if (featured !== undefined) galleryItem.featured = featured === 'true' || featured === true;
    if (isActive !== undefined) galleryItem.isActive = isActive === 'true' || isActive === true;

    // Update image if new one uploaded
    if (req.file) {
      // Delete old image
      const oldFilename = path.basename(galleryItem.imageUrl);
      deleteFile(oldFilename);
      
      galleryItem.imageUrl = `/uploads/${req.file.filename}`;
    }

    await galleryItem.save();

    res.status(200).json({
      success: true,
      message: 'Gallery item updated successfully',
      data: galleryItem
    });
  } catch (error) {
    if (req.file) {
      deleteFile(req.file.filename);
    }

    console.error('Error updating gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating gallery item',
      error: error.message
    });
  }
};

// @desc    Delete gallery item
// @route   DELETE /api/gallery/:id
// @access  Private
exports.deleteGalleryItem = async (req, res) => {
  try {
    const galleryItem = await Gallery.findById(req.params.id);

    if (!galleryItem) {
      return res.status(404).json({
        success: false,
        message: 'Gallery item not found'
      });
    }

    // Delete image file
    const filename = path.basename(galleryItem.imageUrl);
    deleteFile(filename);

    await galleryItem.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Gallery item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting gallery item:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting gallery item',
      error: error.message
    });
  }
};

// @desc    Get gallery categories
// @route   GET /api/gallery/categories/list
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Gallery.distinct('category');
    
    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
};

