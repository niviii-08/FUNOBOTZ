const cacheService = require('../services/cacheService');

const storeCache = (req, res) => {
  const { kitId, query, response } = req.body;

  if (!kitId || !query || !response) {
    return res.status(400).json({
      success: false,
      error: { message: 'kitId, query, and response are required', code: 'MISSING_FIELDS' },
    });
  }

  cacheService.set(kitId, query, response);
  res.json({ success: true, message: 'Cached successfully' });
};

const getCache = (req, res) => {
  const { query } = req.params;
  const { kitId } = req.query;

  if (!kitId) {
    return res.status(400).json({
      success: false,
      error: { message: 'kitId query parameter is required', code: 'MISSING_KIT_ID' },
    });
  }

  const cached = cacheService.get(kitId, query);
  if (!cached) {
    return res.status(404).json({ success: false, cached: null });
  }

  res.json({ success: true, cached });
};

const getCacheStats = (req, res) => {
  res.json({ success: true, stats: cacheService.getStats() });
};

module.exports = { storeCache, getCache, getCacheStats };
