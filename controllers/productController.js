const Product = require('../models/Product');
const { deleteFile } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Compression thresholds (for storing in DB)
const MAX_ORIGINAL_SIZE = 1 * 1024 * 1024; // 1MB
const TARGET_MAX_SIZE = 300 * 1024; // 300KB

async function compressBufferIfNeeded(buffer, mimeType, label = '') {
  try {
    if (!buffer || buffer.length <= MAX_ORIGINAL_SIZE) {
      return { buffer, compressed: false };
    }

    let quality = 80;
    let output = await sharp(buffer, { failOnError: false })
      .jpeg({ quality })
      .toBuffer();

    while (output.length > TARGET_MAX_SIZE && quality > 30) {
      quality -= 10;
      output = await sharp(buffer, { failOnError: false })
        .jpeg({ quality })
        .toBuffer();
    }

    console.log(
      'Image compression worked',
      label ? `(${label})` : '',
      `from ${buffer.length} bytes to ${output.length} bytes`
    );

    return { buffer: output, compressed: true };
  } catch (error) {
    console.error('Error compressing image buffer, using original:', error);
    return { buffer, compressed: false };
  }
}

// @desc    Export all products as CSV (Excel-friendly)
// @route   GET /api/products/export/csv
// @access  Private (Admin)
exports.exportProductsCsv = async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();

    const headers = [
      'Name',
      'NameAr',
      'Description',
      'DescriptionAr',
      'Price',
      'DiscountPercent',
      'Category',
      'Stock',
      'Featured',
      'IsActive',
      'CreatedAt',
      'UpdatedAt'
    ];

    const escape = (value) => {
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes('"') || str.includes(',') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    let csv = headers.join(',') + '\n';

    products.forEach((p) => {
      const row = [
        escape(p.name),
        escape(p.nameAr),
        escape(p.description),
        escape(p.descriptionAr),
        escape(p.price),
        escape(p.discountPercent),
        escape(p.category),
        escape(p.stock),
        escape(p.featured),
        escape(p.isActive),
        escape(p.createdAt),
        escape(p.updatedAt)
      ];
      csv += row.join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    console.error('Error exporting products CSV:', error);
    return res.status(500).json({
      success: false,
      message: 'Error exporting products CSV',
      error: error.message
    });
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
  try {
    const { category, search, featured, page = 1, limit = 12 } = req.query;
    
    let query = { isActive: true };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by featured
    if (featured === 'true') {
      query.featured = true;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const skip = (page - 1) * limit;
    const total = await Product.countDocuments(query);

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching product',
      error: error.message
    });
  }
};

// @desc    Get product image (from DB or fallback to legacy URL)
// @route   GET /api/products/:id/image/:index
// @access  Public
exports.getProductImage = async (req, res) => {
  try {
    const { id, index } = { id: req.params.id, index: req.params.index };
    const idx = parseInt(index, 10) || 0;

    const product = await Product.findById(id).select('imagesData imageUrl');
    if (!product) {
      return res.status(404).send('Product not found');
    }

    // Prefer images stored in DB
    if (product.imagesData && product.imagesData.length > 0) {
      const safeIndex = Math.max(0, Math.min(idx, product.imagesData.length - 1));
      const img = product.imagesData[safeIndex];
      if (img && img.data) {
        res.set('Content-Type', img.contentType || 'image/jpeg');
        return res.send(img.data);
      }
    }

    // Fallback to legacy file-based URL if still present
    if (product.imageUrl) {
      return res.redirect(product.imageUrl);
    }

    return res.status(404).send('Image not found');
  } catch (error) {
    console.error('Error fetching product image:', error);
    return res.status(500).send('Error fetching image');
  }
};

// @desc    Get product PDF from DB
// @route   GET /api/products/:id/pdf
// @access  Public
exports.getProductPdf = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('pdfData');
    if (!product || !product.pdfData || !product.pdfData.data) {
      return res.status(404).send('PDF not found');
    }

    res.set('Content-Type', product.pdfData.contentType || 'application/pdf');
    const filename = product.pdfData.filename || 'document.pdf';
    res.set('Content-Disposition', `inline; filename="${filename}"`);
    return res.send(product.pdfData.data);
  } catch (error) {
    console.error('Error fetching product PDF:', error);
    return res.status(500).send('Error fetching PDF');
  }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      nameAr,
      description,
      descriptionAr,
      price,
      category,
      stock,
      featured,
      discountPercent
    } = req.body;

    const imageFiles = (req.files && req.files.images) || [];
    const pdfFiles = (req.files && req.files.pdf) || [];

    // Read image files into buffers and compress before storing in DB
    const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
    const imagesData = [];

    for (const file of imageFiles) {
      const filePath = path.join(uploadDir, file.filename);
      const rawBuffer = await fs.promises.readFile(filePath);
      const { buffer } = await compressBufferIfNeeded(
        rawBuffer,
        file.mimetype,
        file.originalname || file.filename
      );
      imagesData.push({
        data: buffer,
        contentType: file.mimetype || 'image/jpeg',
        size: buffer.length
      });
    }

    // Optional PDF
    let pdfData = null;
    if (pdfFiles.length > 0) {
      const pdfFile = pdfFiles[0];
      const pdfPath = path.join(uploadDir, pdfFile.filename);
      const pdfBuffer = await fs.promises.readFile(pdfPath);
      pdfData = {
        data: pdfBuffer,
        contentType: pdfFile.mimetype || 'application/pdf',
        size: pdfBuffer.length,
        filename: pdfFile.originalname || pdfFile.filename
      };
    }

    // Normalise discount
    let discount = 0;
    if (discountPercent !== undefined && discountPercent !== '') {
      const parsed = Number(discountPercent);
      if (!isNaN(parsed) && parsed >= 0) {
        discount = Math.min(parsed, 100);
      }
    }

    const product = await Product.create({
      name,
      nameAr,
      description,
      descriptionAr,
      price,
      category,
      imagesData,
      pdfData,
      stock: stock || 0,
      featured: featured === 'true' || featured === true,
      discountPercent: discount
    });

    // Fetch a lean version without heavy binary fields for the response
    const safeProduct = await Product.findById(product._id);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: safeProduct
    });
  } catch (error) {
    // Delete uploaded files if product creation fails
    if (req.files) {
      Object.values(req.files).forEach((arr) => {
        (arr || []).forEach((file) => deleteFile(file.filename));
      });
    }

    console.error('Error creating product:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating product',
      error: error.message
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const {
      name,
      nameAr,
      description,
      descriptionAr,
      price,
      category,
      stock,
      featured,
      isActive,
      discountPercent,
      existingImages
    } = req.body;

    // Update fields
    if (name) product.name = name;
    if (nameAr !== undefined) product.nameAr = nameAr;
    if (description) product.description = description;
    if (descriptionAr !== undefined) product.descriptionAr = descriptionAr;
    if (price !== undefined) product.price = price;
    if (category) product.category = category;
    if (stock !== undefined) product.stock = stock;
    if (featured !== undefined) product.featured = featured === 'true' || featured === true;
    if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;

    // Update discount if provided
    if (discountPercent !== undefined) {
      let discount = 0;
      if (discountPercent !== '') {
        const parsed = Number(discountPercent);
        if (!isNaN(parsed) && parsed >= 0) {
          discount = Math.min(parsed, 100);
        }
      }
      product.discountPercent = discount;
    }

    // Update images/PDF if new ones uploaded - store in DB instead of relying on upload folder
    if (req.files && (req.files.images || req.files.pdf)) {
      const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
      const imagesData = [];

      const imageFiles = req.files.images || [];
      const pdfFiles = req.files.pdf || [];

      for (const file of imageFiles) {
        const filePath = path.join(uploadDir, file.filename);
        try {
          const rawBuffer = await fs.promises.readFile(filePath);
          const { buffer } = await compressBufferIfNeeded(
            rawBuffer,
            file.mimetype,
            file.originalname || file.filename
          );
          imagesData.push({
            data: buffer,
            contentType: file.mimetype || 'image/jpeg',
            size: buffer.length
          });
        } catch (e) {
          console.error('Error reading uploaded image into buffer:', e);
        }
      }

      // Replace imagesData with the new images from this upload
      if (imagesData.length) {
        product.imagesData = imagesData;
      }

      // Optional PDF update
      if (pdfFiles.length > 0) {
        const pdfFile = pdfFiles[0];
        const pdfPath = path.join(uploadDir, pdfFile.filename);
        try {
          const pdfBuffer = await fs.promises.readFile(pdfPath);
          product.pdfData = {
            data: pdfBuffer,
            contentType: pdfFile.mimetype || 'application/pdf',
            size: pdfBuffer.length,
            filename: pdfFile.originalname || pdfFile.filename
          };
        } catch (e) {
          console.error('Error reading uploaded PDF into buffer:', e);
        }
      }

      // Clean up physical files from disk
      Object.values(req.files).forEach((arr) => {
        (arr || []).forEach((file) => deleteFile(file.filename));
      });
    } else if (existingImages !== undefined) {
      // No new uploads, but possibly removed some existing images via UI
      const currentImages = Array.isArray(product.images) && product.images.length
        ? product.images
        : product.imageUrl
        ? [product.imageUrl]
        : [];

      const keep = String(existingImages)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const keepSet = new Set(keep);

      const imagesToDelete = currentImages.filter((url) => !keepSet.has(url));
      imagesToDelete.forEach((imgUrl) => {
        const filename = path.basename(imgUrl);
        deleteFile(filename);
      });

      product.images = currentImages.filter((url) => keepSet.has(url));
      product.imageUrl = product.images[0] || '';
    }

    await product.save();

    // Fetch a lean version without heavy binary fields for the response
    const safeProduct = await Product.findById(product._id);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: safeProduct
    });
  } catch (error) {
    if (req.files && req.files.length) {
      req.files.forEach((file) => deleteFile(file.filename));
    }

    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating product',
      error: error.message
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Delete legacy image files from disk if present
    const imagesToDelete = [];
    if (product.images && product.images.length) {
      imagesToDelete.push(...product.images);
    } else if (product.imageUrl) {
      imagesToDelete.push(product.imageUrl);
    }

    imagesToDelete.forEach((imgUrl) => {
      const filename = path.basename(imgUrl);
      deleteFile(filename);
    });

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting product',
      error: error.message
    });
  }
};

// @desc    Get product categories
// @route   GET /api/products/categories/list
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    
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

