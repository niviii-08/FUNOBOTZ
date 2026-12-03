const express = require('express');
const router = express.Router();

const kitRoutes = require('./kitRoutes');
const chatRoutes = require('./chatRoutes');
const sessionRoutes = require('./sessionRoutes');
const cacheRoutes = require('./cacheRoutes');

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

router.use('/kit', kitRoutes);
router.use('/chat', chatRoutes);
router.use('/session', sessionRoutes);
router.use('/cache', cacheRoutes);

module.exports = router;
