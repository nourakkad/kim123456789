const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const agentController = require('../controllers/agentController');
const { uploadSingle } = require('../middleware/upload');

// Public (admin UI uses cookie auth, but data is non-sensitive)
router.get('/', agentController.getAgents);

// Admin-only CSV export
router.get('/export/csv', protect, agentController.exportAgentsCsv);

// Admin-only mutations
router.post('/', protect, uploadSingle('logo'), agentController.createAgent);
router.put('/:id', protect, uploadSingle('logo'), agentController.updateAgent);
router.delete('/:id', protect, agentController.deleteAgent);

module.exports = router;


