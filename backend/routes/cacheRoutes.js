const express = require('express');
const router = express.Router();
const cacheController = require('../controllers/cacheController');

// POST /api/cache/store
router.post('/store', cacheController.storeCache);

// GET /api/cache/:query
router.get('/:query', cacheController.getCache);

// GET /api/cache-stats
router.get('/stats/summary', cacheController.getCacheStats);

module.exports = router;
