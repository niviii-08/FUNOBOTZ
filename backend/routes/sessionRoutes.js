const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { validateSessionStart } = require('../middleware/validator');

// POST /api/session/start
router.post('/start', validateSessionStart, sessionController.startSession);

// GET /api/session/:id
router.get('/:id', sessionController.getSession);

// PATCH /api/session/:id/stage
router.patch('/:id/stage', sessionController.updateStage);

// DELETE /api/session/:id
router.delete('/:id', sessionController.deleteSession);

module.exports = router;
