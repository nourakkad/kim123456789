const Category = require('../models/Category');
const Product = require('../models/Product');

// @desc    List categories with product counts
// @route   GET /api/categories
// @access  Public
exports.listCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ order: 1, name: 1 });

    // Build counts per category name
    const countsAgg = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    const countsMap = new Map(countsAgg.map(c => [c._id, c.count]));

    const data = categories.map(c => ({
      _id: c._id,
      name: c.name,
      slug: c.slug,
      order: c.order,
      isActive: c.isActive,
      productCount: countsMap.get(c.name) || 0,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error fetching categories' });
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private (Admin)
exports.createCategory = async (req, res) => {
  try {
    const { name, order = 0, isActive = true } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Category already exists' });
    }

    const category = await Category.create({ name: name.trim(), order, isActive });
    return res.status(201).json({ success: true, message: 'Category created', data: category });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error creating category' });
  }
};

// @desc    Update category (rename supported; updates products)
// @route   PUT /api/categories/:id
// @access  Private (Admin)
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, order, isActive } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const oldName = category.name;

    if (typeof name === 'string' && name.trim() && name.trim() !== oldName) {
      // Ensure new name unique
      const exists = await Category.findOne({ name: name.trim() });
      if (exists) {
        return res.status(400).json({ success: false, message: 'Another category with this name already exists' });
      }
      category.name = name.trim();
    }

    if (typeof order !== 'undefined') category.order = order;
    if (typeof isActive !== 'undefined') category.isActive = isActive;

    await category.save();

    // If renamed, update products referencing old name
    if (category.name !== oldName) {
      await Product.updateMany({ category: oldName }, { $set: { category: category.name } });
    }

    return res.status(200).json({ success: true, message: 'Category updated', data: category });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error updating category' });
  }
};

// @desc    Delete category (only if no products)
// @route   DELETE /api/categories/:id
// @access  Private (Admin)
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const inUse = await Product.countDocuments({ category: category.name });
    if (inUse > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete: category in use by products' });
    }

    await category.deleteOne();
    return res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error deleting category' });
  }
};


