const Agent = require('../models/Agent');

// @desc    Get all agents (for admin)
// @route   GET /api/agents
// @access  Public (admin UI relies on cookie-based auth; data is non-sensitive)
exports.getAgents = async (req, res) => {
  try {
    const agents = await Agent.find({}).sort({ order: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: agents.length,
      data: agents
    });
  } catch (error) {
    console.error('Error fetching agents:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching agents',
      error: error.message
    });
  }
};

// @desc    Export all agents as CSV (Excel-friendly)
// @route   GET /api/agents/export/csv
// @access  Private (Admin)
exports.exportAgentsCsv = async (req, res) => {
  try {
    const agents = await Agent.find({}).sort({ order: 1, createdAt: -1 }).lean();

    const headers = [
      'Name',
      'Role',
      'Tag',
      'Description',
      'Location',
      'Email',
      'Phone',
      'Type',
      'Order',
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

    agents.forEach((a) => {
      const row = [
        escape(a.name),
        escape(a.role),
        escape(a.tag),
        escape(a.description),
        escape(a.location),
        escape(a.email),
        escape(a.phone),
        escape(a.type),
        escape(a.order),
        escape(a.isActive),
        escape(a.createdAt),
        escape(a.updatedAt)
      ];
      csv += row.join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="agents.csv"');
    return res.status(200).send(csv);
  } catch (error) {
    console.error('Error exporting agents CSV:', error);
    return res.status(500).json({
      success: false,
      message: 'Error exporting agents CSV',
      error: error.message
    });
  }
};

// @desc    Create new agent
// @route   POST /api/agents
// @access  Private (Admin)
exports.createAgent = async (req, res) => {
  try {
    const { name, role, tag, description, location, email, phone, type, order, isActive } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }

    let logoUrl = '';
    if (req.file && req.file.filename) {
      logoUrl = '/uploads/' + req.file.filename;
    }

    const agent = await Agent.create({
      name: name.trim(),
      role: role || '',
      tag: tag || '',
      description: description || '',
      location: location || '',
      email: email || '',
      phone: phone || '',
      logo: logoUrl,
      type: type && ['regional', 'service', 'opportunity', 'other'].includes(type) ? type : 'regional',
      order: typeof order !== 'undefined' ? order : 0,
      isActive: typeof isActive !== 'undefined' ? isActive === true || isActive === 'true' : true
    });

    res.status(201).json({
      success: true,
      message: 'Agent created successfully',
      data: agent
    });
  } catch (error) {
    console.error('Error creating agent:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating agent',
      error: error.message
    });
  }
};

// @desc    Update agent
// @route   PUT /api/agents/:id
// @access  Private (Admin)
exports.updateAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, tag, description, location, email, phone, type, order, isActive } = req.body;

    const agent = await Agent.findById(id);
    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    if (typeof name === 'string' && name.trim()) agent.name = name.trim();
    if (role !== undefined) agent.role = role;
    if (tag !== undefined) agent.tag = tag;
    if (description !== undefined) agent.description = description;
    if (location !== undefined) agent.location = location;
    if (email !== undefined) agent.email = email;
    if (phone !== undefined) agent.phone = phone;

    // Optional logo update
    if (req.file && req.file.filename) {
      agent.logo = '/uploads/' + req.file.filename;
    }
    if (type && ['regional', 'service', 'opportunity', 'other'].includes(type)) {
      agent.type = type;
    }
    if (order !== undefined) agent.order = order;
    if (isActive !== undefined) agent.isActive = isActive === true || isActive === 'true';

    await agent.save();

    res.status(200).json({
      success: true,
      message: 'Agent updated successfully',
      data: agent
    });
  } catch (error) {
    console.error('Error updating agent:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating agent',
      error: error.message
    });
  }
};

// @desc    Delete agent
// @route   DELETE /api/agents/:id
// @access  Private (Admin)
exports.deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const agent = await Agent.findById(id);

    if (!agent) {
      return res.status(404).json({ success: false, message: 'Agent not found' });
    }

    await agent.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Agent deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting agent:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting agent',
      error: error.message
    });
  }
};


