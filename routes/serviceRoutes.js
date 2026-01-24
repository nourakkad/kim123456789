const express = require('express');
const router = express.Router();
const {
  listServicesAdmin,
  createService,
  updateService,
  deleteService,
  listServicesPublic
} = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');

// Public list for services page (optional, if needed by frontend)
router.get('/public', listServicesPublic);

// Admin (JSON) endpoints
router.get('/', protect, listServicesAdmin);
router.post('/', protect, createService);
router.put('/:id', protect, updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;



