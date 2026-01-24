const Settings = require('../models/Settings');

// @desc    Get settings
// @route   GET /api/settings
// @access  Public
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.getSettings();

    res.status(200).json({
      success: true,
      data: settings
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching settings',
      error: error.message
    });
  }
};

// @desc    Update settings
// @route   PUT /api/settings
// @access  Private
exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.getSettings();

    // Update fields
    const allowedFields = [
      'siteName', 'siteDescription', 'siteKeywords', 'logo', 'favicon',
      'siteNameAr', 'siteDescriptionAr', 'siteKeywordsAr',
      'email', 'phone', 'lineNumber', 'address', 'facebook', 'twitter', 'instagram',
      'linkedin', 'youtube', 'businessHours',
      'addressAr', 'businessHoursAr',
      'heroHeading', 'heroSubheading', 'heroHeadingAr', 'heroSubheadingAr',
      'metaTitle', 'metaDescription',
      'enableGallery', 'enableProducts', 'enableContact',
      'maintenanceMode', 'maintenanceMessage', 'maintenanceMessageAr'
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();

    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
      data: settings
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating settings',
      error: error.message
    });
  }
};

