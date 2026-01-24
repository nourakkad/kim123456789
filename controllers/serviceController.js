const Service = require('../models/Service');

// @desc    List services (admin tree)
// @route   GET /api/services
// @access  Private (Admin)
exports.listServicesAdmin = async (req, res) => {
  try {
    const services = await Service.find({}).sort({ order: 1, name: 1 }).lean();

    const parents = services.filter((s) => !s.parent);
    const childrenByParent = {};
    services.forEach((s) => {
      if (s.parent) {
        const key = String(s.parent);
        if (!childrenByParent[key]) childrenByParent[key] = [];
        childrenByParent[key].push(s);
      }
    });

    const data = services.map((s) => ({
      _id: s._id,
      name: s.name,
      nameAr: s.nameAr,
      description: s.description,
      descriptionAr: s.descriptionAr,
      order: s.order,
      isActive: s.isActive,
      parentId: s.parent || null,
      parentName: s.parent ? (services.find((p) => String(p._id) === String(s.parent))?.name || null) : null,
      hasChildren: !!childrenByParent[String(s._id)]
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Error fetching services:', error);
    return res.status(500).json({ success: false, message: 'Error fetching services' });
  }
};

// @desc    Create service (top-level or sub-service)
// @route   POST /api/services
// @access  Private (Admin)
exports.createService = async (req, res) => {
  try {
    const { name, nameAr, description, descriptionAr, order = 0, isActive = true, parent } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    let parentRef = null;
    if (parent) {
      const parentSvc = await Service.findById(parent);
      if (!parentSvc) {
        return res.status(400).json({ success: false, message: 'Parent service not found' });
      }
      // Prevent deeper than 2 levels
      if (parentSvc.parent) {
        return res.status(400).json({ success: false, message: 'Cannot assign a sub-service as parent' });
      }
      parentRef = parentSvc._id;
    }

    const service = await Service.create({
      name: name.trim(),
      nameAr,
      description,
      descriptionAr,
      order,
      isActive,
      parent: parentRef
    });

    return res.status(201).json({ success: true, message: 'Service created', data: service });
  } catch (error) {
    console.error('Error creating service:', error);
    return res.status(500).json({ success: false, message: 'Error creating service' });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Admin)
exports.updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, nameAr, description, descriptionAr, order, isActive, parent } = req.body;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (typeof name === 'string' && name.trim()) {
      service.name = name.trim();
    }
    if (nameAr !== undefined) service.nameAr = nameAr;
    if (description !== undefined) service.description = description;
    if (descriptionAr !== undefined) service.descriptionAr = descriptionAr;
    if (typeof order !== 'undefined') service.order = order;
    if (typeof isActive !== 'undefined') service.isActive = isActive;

    // Parent handling
    if (typeof parent !== 'undefined') {
      if (!parent) {
        service.parent = null;
      } else {
        if (String(parent) === String(id)) {
          return res.status(400).json({ success: false, message: 'Service cannot be its own parent' });
        }
        const parentSvc = await Service.findById(parent);
        if (!parentSvc) {
          return res.status(400).json({ success: false, message: 'Parent service not found' });
        }
        if (parentSvc.parent) {
          return res.status(400).json({ success: false, message: 'Cannot assign a sub-service as parent' });
        }
        service.parent = parentSvc._id;
      }
    }

    await service.save();

    return res.status(200).json({ success: true, message: 'Service updated', data: service });
  } catch (error) {
    console.error('Error updating service:', error);
    return res.status(500).json({ success: false, message: 'Error updating service' });
  }
};

// @desc    Delete service (only if no children)
// @route   DELETE /api/services/:id
// @access  Private (Admin)
exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const hasChildren = await Service.countDocuments({ parent: service._id });
    if (hasChildren > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete: service has sub-services' });
    }

    await service.deleteOne();
    return res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (error) {
    console.error('Error deleting service:', error);
    return res.status(500).json({ success: false, message: 'Error deleting service' });
  }
};

// @desc    List services for public services page (tree)
// @route   GET /api/services/public
// @access  Public
exports.listServicesPublic = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();

    const parents = services.filter((s) => !s.parent);
    const childrenByParent = {};
    services.forEach((s) => {
      if (s.parent) {
        const key = String(s.parent);
        if (!childrenByParent[key]) childrenByParent[key] = [];
        childrenByParent[key].push(s);
      }
    });

    const tree = parents.map((p) => ({
      ...p,
      children: childrenByParent[String(p._id)] || []
    }));

    return res.status(200).json({ success: true, data: tree });
  } catch (error) {
    console.error('Error fetching public services:', error);
    return res.status(500).json({ success: false, message: 'Error fetching services' });
  }
};


