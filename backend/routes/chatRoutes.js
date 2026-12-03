const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { validateChat } = require('../middleware/validator');
const { chatLimiter } = require('../middleware/rateLimiter');

// POST /api/chat — text message
router.post('/', chatLimiter, validateChat, chatController.sendMessage);

// POST /api/chat/vision — message + image
router.post('/vision', chatLimiter, chatController.sendVisionMessage || chatController.sendMessage);

module.exports = router;
