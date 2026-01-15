const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const agentController = require('../controllers/agentController');

// Public (admin UI uses cookie auth, but data is non-sensitive)
router.get('/', agentController.getAgents);

// Admin-only CSV export
router.get('/export/csv', protect, agentController.exportAgentsCsv);

// Admin-only mutations
router.post('/', protect, agentController.createAgent);
router.put('/:id', protect, agentController.updateAgent);
router.delete('/:id', protect, agentController.deleteAgent);

module.exports = router;


